import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcryptjs';
import { DataSource, In } from 'typeorm';
import { Category } from '../categories/entities/category.entity.js';
import { FridgeService } from '../fridge/fridge.service.js';
import { Ingredient } from '../ingredients/entities/ingredient.entity.js';
import { IngredientType } from '../ingredients/enums/ingredient-type.enum.js';
import { MealPlanService } from '../meal-plan/meal-plan.service.js';
import { RecipeIngredient } from '../recipes/entities/recipe-ingredient.entity.js';
import { Recipe } from '../recipes/entities/recipe.entity.js';
import { computeMacrosPerServing } from '../recipes/recipe-macros.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../users/enums/role.enum.js';
import { UsersService } from '../users/users.service.js';
import { CATEGORIES } from './data/categories.data.js';
import { INGREDIENTS, IngredientSeed } from './data/ingredients.data.js';
import { RECIPES, RecipeSeed } from './data/recipes.data.js';

interface Counter {
  created: number;
  skipped: number;
}

export interface SeedSummary {
  categories: Counter;
  ingredients: Counter;
  recipes: Counter;
  admin: Counter;
  // Queda en 0/0 si no se definen DEMO_USER_EMAIL y DEMO_USER_PASSWORD
  demoUser: Counter;
}

const BCRYPT_ROUNDS = 10;

// Metas diarias del usuario de demo
const DEMO_MACROS = {
  dailyCalories: 2000,
  dailyProtein: 150,
  dailyCarbs: 200,
  dailyFat: 67,
};

// Ingredientes que el usuario de demo tiene en la nevera (14, de los cuatro tipos)
const DEMO_FRIDGE = [
  'Pechuga de pollo',
  'Huevo',
  'Arroz blanco',
  'Tomate',
  'Cebolla',
  'Ajo',
  'Leche',
  'Queso fresco',
  'Aguacate',
  'Zanahoria',
  'Avena',
  'Aceite de oliva',
  'Papa',
  'Yogur natural',
];

// Cuántas líneas de la lista de compras de cada tipo se dejan marcadas como compradas
const DEMO_BOUGHT_PER_TYPE = 3;

@Injectable()
export class SeedService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
    private readonly usersService: UsersService,
    private readonly mealPlanService: MealPlanService,
    private readonly fridgeService: FridgeService,
  ) {}

  // Idempotente: crea solo lo que no existe y nunca sobrescribe datos existentes.
  async run(): Promise<SeedSummary> {
    const adminEmail = this.config
      .getOrThrow<string>('ADMIN_EMAIL')
      .trim()
      .toLowerCase();
    const adminPassword = this.config.getOrThrow<string>('ADMIN_PASSWORD');

    const summary = await this.dataSource.transaction(async (manager) => {
      const summary: SeedSummary = {
        categories: { created: 0, skipped: 0 },
        ingredients: { created: 0, skipped: 0 },
        recipes: { created: 0, skipped: 0 },
        admin: { created: 0, skipped: 0 },
        demoUser: { created: 0, skipped: 0 },
      };

      // Categorías
      const categories = new Map<string, Category>();
      for (const name of CATEGORIES) {
        let category = await manager.findOneBy(Category, { name });
        if (category) {
          summary.categories.skipped++;
        } else {
          category = await manager.save(manager.create(Category, { name }));
          summary.categories.created++;
        }
        categories.set(name, category);
      }

      // Ingredientes
      const ingredients = new Map<string, Ingredient>();
      for (const data of INGREDIENTS) {
        let ingredient = await manager.findOneBy(Ingredient, {
          name: data.name,
        });
        if (ingredient) {
          summary.ingredients.skipped++;
        } else {
          ingredient = await manager.save(
            manager.create(Ingredient, {
              ...data,
              gramsPerUnit: data.gramsPerUnit ?? null,
            }),
          );
          summary.ingredients.created++;
        }
        ingredients.set(data.name, ingredient);
      }

      // Recetas (con sus ingredientes y macros por porción calculados)
      const seedByIngredient = new Map(INGREDIENTS.map((i) => [i.name, i]));
      for (const seed of RECIPES) {
        if (await manager.existsBy(Recipe, { name: seed.name })) {
          summary.recipes.skipped++;
          continue;
        }

        const category = categories.get(seed.category);
        if (!category) {
          throw new Error(`Categoría inexistente en el seed: ${seed.category}`);
        }

        const recipe = await manager.save(
          manager.create(Recipe, {
            name: seed.name,
            description: seed.description,
            prepTimeMinutes: seed.prepTimeMinutes,
            servingSize: seed.servingSize,
            categoryId: category.id,
            ...this.macrosOf(seed, seedByIngredient),
          }),
        );

        const rows = seed.ingredients.map((line) => {
          const ingredient = ingredients.get(line.ingredient);
          if (!ingredient) {
            throw new Error(
              `Ingrediente inexistente en el seed: ${line.ingredient}`,
            );
          }
          return manager.create(RecipeIngredient, {
            recipeId: recipe.id,
            ingredientId: ingredient.id,
            quantity: line.quantity,
            unit: line.unit,
          });
        });
        await manager.save(rows);
        summary.recipes.created++;
      }

      // Usuario administrador
      if (await manager.existsBy(User, { email: adminEmail })) {
        summary.admin.skipped++;
      } else {
        await manager.save(
          manager.create(User, {
            email: adminEmail,
            password: await bcrypt.hash(adminPassword, BCRYPT_ROUNDS),
            role: Role.ADMIN,
          }),
        );
        summary.admin.created++;
      }

      return summary;
    });

    // Va después de la transacción: los servicios de la app usan sus propios repositorios
    // y necesitan ya confirmados el catálogo y las recetas
    summary.demoUser = await this.seedDemoUser();
    return summary;
  }

  // Usuario de demo opcional: solo si están DEMO_USER_EMAIL y DEMO_USER_PASSWORD.
  // Si ya existe no se toca (nunca se sobrescriben sus datos).
  private async seedDemoUser(): Promise<Counter> {
    const email = this.config
      .get<string>('DEMO_USER_EMAIL')
      ?.trim()
      .toLowerCase();
    const password = this.config.get<string>('DEMO_USER_PASSWORD');
    if (!email || !password) {
      return { created: 0, skipped: 0 };
    }

    const users = this.dataSource.getRepository(User);
    if (await users.existsBy({ email })) {
      return { created: 0, skipped: 1 };
    }

    const user = await users.save(
      users.create({
        email,
        password: await bcrypt.hash(password, BCRYPT_ROUNDS),
        role: Role.USER,
      }),
    );

    await this.usersService.updateMacros(user.id, DEMO_MACROS);
    await this.mealPlanService.generate(user.id);
    await this.fillDemoFridge(user.id);
    await this.markDemoShoppingAsBought(user.id);
    return { created: 1, skipped: 0 };
  }

  private async fillDemoFridge(userId: string): Promise<void> {
    const ingredients = await this.dataSource
      .getRepository(Ingredient)
      .findBy({ name: In(DEMO_FRIDGE) });
    for (const ingredient of ingredients) {
      await this.fridgeService.add(userId, ingredient.id);
    }
  }

  // Marca como compradas las primeras líneas (por nombre) de cada tipo de ingrediente
  private async markDemoShoppingAsBought(userId: string): Promise<void> {
    const { items } = await this.mealPlanService.getShoppingList(userId);
    const sorted = [...items].sort((a, b) =>
      a.name.localeCompare(b.name, 'es'),
    );

    for (const type of Object.values(IngredientType)) {
      const lines = sorted
        .filter((item) => item.type === type)
        .slice(0, DEMO_BOUGHT_PER_TYPE);
      for (const line of lines) {
        await this.mealPlanService.setBought(userId, {
          ingredientId: line.ingredientId,
          unit: line.unit,
          bought: true,
        });
      }
    }
  }

  // Macros por porción con los valores del archivo del seed (no con los de la base,
  // para que el resultado no dependa de cambios hechos después por un ADMIN)
  private macrosOf(
    recipe: RecipeSeed,
    seedByIngredient: Map<string, IngredientSeed>,
  ) {
    const lines = recipe.ingredients.map((line) => {
      const data = seedByIngredient.get(line.ingredient);
      if (!data) {
        throw new Error(
          `Ingrediente inexistente en el seed: ${line.ingredient}`,
        );
      }
      return { quantity: line.quantity, unit: line.unit, ingredient: data };
    });
    return computeMacrosPerServing(lines, recipe.servingSize);
  }
}
