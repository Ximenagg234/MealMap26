import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { FridgeService } from '../fridge/fridge.service.js';
import { Ingredient } from '../ingredients/entities/ingredient.entity.js';
import { IngredientType } from '../ingredients/enums/ingredient-type.enum.js';
import { MealPlan } from '../meal-plan/entities/meal-plan.entity.js';
import { MealPlanService } from '../meal-plan/meal-plan.service.js';
import { Unit } from '../recipes/enums/unit.enum.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../users/enums/role.enum.js';
import { UsersService } from '../users/users.service.js';
import { CATEGORIES } from './data/categories.data.js';
import { INGREDIENTS } from './data/ingredients.data.js';
import { RECIPES } from './data/recipes.data.js';
import { SeedService } from './seed.service.js';

describe('SeedService (usuario de demo)', () => {
  let service: SeedService;

  const baseSummary = {
    categories: { created: CATEGORIES.length, skipped: 0 },
    ingredients: { created: INGREDIENTS.length, skipped: 0 },
    recipes: { created: RECIPES.length, skipped: 0 },
    admin: { created: 1, skipped: 0 },
    demoUser: { created: 0, skipped: 0, completed: 0 },
  };

  // Valores falsos solo para las pruebas
  const env: Record<string, string | undefined> = {};
  const config = {
    getOrThrow: vi.fn((key: string) => {
      const value = env[key];
      if (value === undefined) throw new Error(`falta ${key}`);
      return value;
    }),
    get: vi.fn((key: string) => env[key]),
  };

  const users = { findOneBy: vi.fn(), create: vi.fn(), save: vi.fn() };
  const plans = { existsBy: vi.fn() };
  const ingredients = { findBy: vi.fn() };
  const dataSource = {
    // El cuerpo de la transacción (catálogo y admin) lo cubre la prueba e2e del seed
    transaction: vi.fn(),
    getRepository: vi.fn(),
  };
  const usersService = { getMacros: vi.fn(), updateMacros: vi.fn() };
  const mealPlanService = {
    generate: vi.fn(),
    getShoppingList: vi.fn(),
    setBought: vi.fn(),
  };
  const fridgeService = { add: vi.fn(), list: vi.fn() };

  const line = (name: string, type: IngredientType) => ({
    ingredientId: `id-${name}`,
    name,
    type,
    unit: Unit.GRAMS,
    quantity: 100,
    label: name,
    bought: false,
  });

  const NO_GOALS = {
    dailyCalories: null,
    dailyProtein: null,
    dailyCarbs: null,
    dailyFat: null,
  };
  const DEMO_GOALS = {
    dailyCalories: 2000,
    dailyProtein: 150,
    dailyCarbs: 200,
    dailyFat: 67,
  };
  const types = Object.values(IngredientType);
  // 5 líneas de cada tipo, en desorden: solo deben marcarse las 3 primeras por nombre
  const shoppingItems = (bought = false) =>
    types.flatMap((type) =>
      ['e', 'b', 'd', 'a', 'c'].map((n) => ({
        ...line(`${type}-${n}`, type),
        bought,
      })),
    );
  const demoEnv = () => {
    env.DEMO_USER_EMAIL = 'demo-test@example.com';
    env.DEMO_USER_PASSWORD = 'demo-test-password';
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    for (const key of Object.keys(env)) delete env[key];
    env.ADMIN_EMAIL = 'admin-test@example.com';
    env.ADMIN_PASSWORD = 'admin-test-password';

    dataSource.transaction.mockResolvedValue(structuredClone(baseSummary));
    dataSource.getRepository.mockImplementation((entity: unknown) =>
      entity === User
        ? users
        : entity === Ingredient
          ? ingredients
          : entity === MealPlan
            ? plans
            : null,
    );
    users.findOneBy.mockResolvedValue(null);
    plans.existsBy.mockResolvedValue(false);
    fridgeService.list.mockResolvedValue([]);
    usersService.getMacros.mockResolvedValue(NO_GOALS);
    usersService.updateMacros.mockResolvedValue(DEMO_GOALS);
    ingredients.findBy.mockResolvedValue(
      Array.from({ length: 14 }, (_, i) => ({ id: `ing-${i}` })),
    );
    mealPlanService.getShoppingList.mockResolvedValue({
      weekStartDate: '2026-10-05',
      items: shoppingItems(),
    });
    users.create.mockImplementation((data: object) => data);
    users.save.mockImplementation((data: object) =>
      Promise.resolve({ id: 'demo-id', ...data }),
    );

    const moduleRef = await Test.createTestingModule({
      providers: [
        SeedService,
        { provide: DataSource, useValue: dataSource },
        { provide: ConfigService, useValue: config },
        { provide: UsersService, useValue: usersService },
        { provide: MealPlanService, useValue: mealPlanService },
        { provide: FridgeService, useValue: fridgeService },
      ],
    }).compile();
    service = moduleRef.get(SeedService);
  });

  it('omite el usuario de demo si faltan las variables DEMO_USER_*', async () => {
    env.DEMO_USER_EMAIL = 'demo-test@example.com';

    const summary = await service.run();

    expect(summary.demoUser).toEqual({ created: 0, skipped: 0, completed: 0 });
    expect(users.findOneBy).not.toHaveBeenCalled();
    expect(usersService.updateMacros).not.toHaveBeenCalled();
  });

  it('crea el usuario de demo con metas, plan, nevera y compras marcadas', async () => {
    env.DEMO_USER_EMAIL = '  Demo-Test@Example.com ';
    env.DEMO_USER_PASSWORD = 'demo-test-password';

    const summary = await service.run();

    expect(summary.demoUser).toEqual({ created: 1, skipped: 0, completed: 0 });
    const saved = users.save.mock.calls[0][0] as User;
    expect(saved.email).toBe('demo-test@example.com');
    expect(saved.role).toBe(Role.USER);
    expect(saved.password).toMatch(/^\$2[aby]\$/);
    expect(saved.password).not.toContain('demo-test-password');
    expect(usersService.updateMacros).toHaveBeenCalledWith('demo-id', {
      dailyCalories: 2000,
      dailyProtein: 150,
      dailyCarbs: 200,
      dailyFat: 67,
    });
    expect(mealPlanService.generate).toHaveBeenCalledWith('demo-id');
    expect(fridgeService.add).toHaveBeenCalledTimes(14);
    expect(mealPlanService.setBought).toHaveBeenCalledTimes(12);
    const bought = mealPlanService.setBought.mock.calls.map(
      ([, dto]) => dto.ingredientId,
    );
    for (const type of types) {
      for (const n of ['a', 'b', 'c'])
        expect(bought).toContain(`id-${type}-${n}`);
      expect(bought).not.toContain(`id-${type}-d`);
      expect(bought).not.toContain(`id-${type}-e`);
    }
  });

  it('completa un usuario existente vacío sin recrearlo', async () => {
    demoEnv();
    users.findOneBy.mockResolvedValue({ id: 'existing-id' });

    const summary = await service.run();

    expect(summary.demoUser).toEqual({ created: 0, skipped: 0, completed: 1 });
    expect(users.save).not.toHaveBeenCalled();
    expect(usersService.updateMacros).toHaveBeenCalledWith(
      'existing-id',
      DEMO_GOALS,
    );
    expect(mealPlanService.generate).toHaveBeenCalledWith('existing-id');
    expect(fridgeService.add).toHaveBeenCalledTimes(14);
    expect(mealPlanService.setBought).toHaveBeenCalledTimes(12);
  });

  it('conserva las metas y el plan propios del usuario existente', async () => {
    demoEnv();
    users.findOneBy.mockResolvedValue({ id: 'existing-id' });
    usersService.getMacros.mockResolvedValue({
      ...NO_GOALS,
      dailyCalories: 1800,
      dailyProtein: 90,
      dailyCarbs: 180,
      dailyFat: 50,
    });
    plans.existsBy.mockResolvedValue(true);

    const summary = await service.run();

    expect(summary.demoUser.completed).toBe(1);
    expect(usersService.updateMacros).not.toHaveBeenCalled();
    expect(mealPlanService.generate).not.toHaveBeenCalled();
  });

  it('no genera plan si el usuario tiene metas incompletas', async () => {
    demoEnv();
    users.findOneBy.mockResolvedValue({ id: 'existing-id' });
    usersService.getMacros.mockResolvedValue({
      ...NO_GOALS,
      dailyCalories: 1800,
    });
    fridgeService.list.mockResolvedValue([{ ingredientId: 'x', name: 'x' }]);

    const summary = await service.run();

    expect(summary.demoUser).toEqual({ created: 0, skipped: 1, completed: 0 });
    expect(mealPlanService.generate).not.toHaveBeenCalled();
    expect(mealPlanService.getShoppingList).not.toHaveBeenCalled();
  });

  it('omite el usuario existente si ya tiene todo (nevera y compras incluidas)', async () => {
    demoEnv();
    users.findOneBy.mockResolvedValue({ id: 'existing-id' });
    usersService.getMacros.mockResolvedValue(DEMO_GOALS);
    plans.existsBy.mockResolvedValue(true);
    fridgeService.list.mockResolvedValue([{ ingredientId: 'x', name: 'x' }]);
    mealPlanService.getShoppingList.mockResolvedValue({
      weekStartDate: '2026-10-05',
      items: shoppingItems().map((item, i) => ({ ...item, bought: i === 0 })),
    });

    const summary = await service.run();

    expect(summary.demoUser).toEqual({ created: 0, skipped: 1, completed: 0 });
    expect(usersService.updateMacros).not.toHaveBeenCalled();
    expect(mealPlanService.generate).not.toHaveBeenCalled();
    expect(fridgeService.add).not.toHaveBeenCalled();
    expect(mealPlanService.setBought).not.toHaveBeenCalled();
  });
});
