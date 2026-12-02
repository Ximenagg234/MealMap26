import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { Category } from '../src/categories/entities/category.entity.js';
import { Ingredient } from '../src/ingredients/entities/ingredient.entity.js';
import { RecipeIngredient } from '../src/recipes/entities/recipe-ingredient.entity.js';
import { Recipe } from '../src/recipes/entities/recipe.entity.js';
import { CATEGORIES } from '../src/seed/data/categories.data.js';
import { INGREDIENTS } from '../src/seed/data/ingredients.data.js';
import { RECIPES } from '../src/seed/data/recipes.data.js';
import { User } from '../src/users/entities/user.entity.js';
import { Role } from '../src/users/enums/role.enum.js';
import { createTestApp } from './support/test-app.js';

describe('Seed (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  const http = () => request(app.getHttpServer());
  const seedKey = () => process.env.SEED_KEY as string;

  const linesInRecipes = RECIPES.reduce(
    (sum, r) => sum + r.ingredients.length,
    0,
  );

  beforeAll(async () => {
    // Usuario de demo del seed: valores falsos, solo para este archivo (los demás e2e
    // llaman a /seed y no esperan este usuario)
    process.env.DEMO_USER_EMAIL = 'demo-e2e@mealmap.test';
    process.env.DEMO_USER_PASSWORD = 'Demo-E2E-12345';
    ({ app, dataSource } = await createTestApp());
  });

  afterAll(async () => {
    delete process.env.DEMO_USER_EMAIL;
    delete process.env.DEMO_USER_PASSWORD;
    await app.close();
  });

  it('responde 403 sin llave o con una llave incorrecta', async () => {
    await http().post('/seed').expect(403);
    await http().post('/seed').set('x-seed-key', 'incorrecta').expect(403);
    expect(await dataSource.getRepository(Category).count()).toBe(0);
  });

  it('carga categorías, ingredientes, recetas y el admin', async () => {
    const res = await http()
      .post('/seed')
      .set('x-seed-key', seedKey())
      .expect(201);

    expect(res.body).toEqual({
      categories: { created: CATEGORIES.length, skipped: 0 },
      ingredients: { created: INGREDIENTS.length, skipped: 0 },
      recipes: { created: RECIPES.length, skipped: 0 },
      admin: { created: 1, skipped: 0 },
      demoUser: { created: 1, skipped: 0, completed: 0 },
    });
    expect(await dataSource.getRepository(Category).count()).toBe(
      CATEGORIES.length,
    );
    expect(await dataSource.getRepository(Ingredient).count()).toBe(
      INGREDIENTS.length,
    );
    expect(await dataSource.getRepository(Recipe).count()).toBe(RECIPES.length);
    expect(await dataSource.getRepository(RecipeIngredient).count()).toBe(
      linesInRecipes,
    );
  });

  it('crea el admin con rol ADMIN y la contraseña hasheada', async () => {
    const admin = await dataSource.getRepository(User).findOne({
      where: { email: process.env.ADMIN_EMAIL },
      select: { id: true, role: true, password: true },
    });

    expect(admin?.role).toBe(Role.ADMIN);
    expect(admin?.password).toMatch(/^\$2[aby]\$/);
    await http()
      .post('/auth/login')
      .send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      })
      .expect(200);
  });

  it('crea el usuario de demo con metas, plan, nevera y compras marcadas', async () => {
    const demo = await dataSource.getRepository(User).findOneByOrFail({
      email: process.env.DEMO_USER_EMAIL,
    });
    expect(demo.role).toBe(Role.USER);

    const login = await http()
      .post('/auth/login')
      .send({
        email: process.env.DEMO_USER_EMAIL,
        password: process.env.DEMO_USER_PASSWORD,
      })
      .expect(200);
    const auth = { Authorization: `Bearer ${login.body.accessToken}` };

    const macros = await http().get('/users/me/macros').set(auth).expect(200);
    expect(macros.body).toEqual({
      dailyCalories: 2000,
      dailyProtein: 150,
      dailyCarbs: 200,
      dailyFat: 67,
    });

    const plan = await http().get('/meal-plan').set(auth).expect(200);
    expect(plan.body.days).toHaveLength(7);

    const fridge = await http().get('/fridge').set(auth).expect(200);
    expect(fridge.body).toHaveLength(14);

    const list = await http()
      .get('/meal-plan/shopping-list')
      .set(auth)
      .expect(200);
    const bought = list.body.items.filter(
      (item: { bought: boolean }) => item.bought,
    );
    expect(bought).toHaveLength(12);
    for (const type of ['FRESH', 'PROTEIN', 'DAIRY', 'PANTRY']) {
      expect(
        bought.filter((item: { type: string }) => item.type === type),
      ).toHaveLength(3);
    }
  });

  it('calcula los macros por porción como números positivos', async () => {
    const recipe = await dataSource
      .getRepository(Recipe)
      .findOneByOrFail({ name: 'Pollo con arroz y brócoli' });

    // 400 g pollo + 150 g arroz + 200 g brócoli + 10 ml aceite + 5 g ajo, entre 2 porciones
    expect(typeof recipe.calories).toBe('number');
    expect(recipe.calories).toBeCloseTo(685.68, 1);
    expect(recipe.protein).toBeCloseTo(70.29, 1);
    expect(recipe.servingSize).toBe(2);
  });

  it('clasifica los ingredientes con su dieta y sus alérgenos', async () => {
    const repository = dataSource.getRepository(Ingredient);

    expect(await repository.findOneByOrFail({ name: 'Huevo' })).toMatchObject({
      diet: 'VEGETARIAN',
      allergens: ['EGG'],
    });
    expect(await repository.findOneByOrFail({ name: 'Camarón' })).toMatchObject(
      { diet: 'OMNIVORE', allergens: ['SHELLFISH'] },
    );
    expect(
      await repository.findOneByOrFail({ name: 'Harina de almendras' }),
    ).toMatchObject({ diet: 'VEGAN', allergens: ['NUTS'] });
  });

  it('clasifica los ingredientes que existían sin clasificar, sin pisar los ajustados', async () => {
    const repository = dataSource.getRepository(Ingredient);
    // Como quedaron las filas antes de que existiera la clasificación
    await repository.update(
      { name: 'Huevo' },
      { diet: 'OMNIVORE' as never, allergens: [] },
    );
    // Un administrador ya ajustó este ingrediente a mano
    await repository.update(
      { name: 'Leche' },
      { diet: 'VEGAN' as never, allergens: [] },
    );

    await http().post('/seed').set('x-seed-key', seedKey()).expect(201);

    expect(await repository.findOneByOrFail({ name: 'Huevo' })).toMatchObject({
      diet: 'VEGETARIAN',
      allergens: ['EGG'],
    });
    expect(await repository.findOneByOrFail({ name: 'Leche' })).toMatchObject({
      diet: 'VEGAN',
      allergens: [],
    });
    await repository.update(
      { name: 'Leche' },
      { diet: 'VEGETARIAN' as never, allergens: ['LACTOSE'] as never },
    );
  });

  it('guarda el peso por taza de los ingredientes que se miden en tazas', async () => {
    const repository = dataSource.getRepository(Ingredient);

    expect(
      (await repository.findOneByOrFail({ name: 'Harina de trigo' }))
        .gramsPerCup,
    ).toBe(120);
    expect(
      (await repository.findOneByOrFail({ name: 'Arroz blanco' })).gramsPerCup,
    ).toBe(190);
    // Una taza de huevos no tiene sentido: se mide en unidades
    expect(
      (await repository.findOneByOrFail({ name: 'Huevo' })).gramsPerCup,
    ).toBeNull();
  });

  it('completa el peso por taza de los que no lo tenían, sin pisar el ajustado', async () => {
    const repository = dataSource.getRepository(Ingredient);
    await repository.update({ name: 'Harina de trigo' }, { gramsPerCup: null });
    await repository.update({ name: 'Azúcar' }, { gramsPerCup: 180 });

    await http().post('/seed').set('x-seed-key', seedKey()).expect(201);

    expect(
      (await repository.findOneByOrFail({ name: 'Harina de trigo' }))
        .gramsPerCup,
    ).toBe(120);
    expect(
      (await repository.findOneByOrFail({ name: 'Azúcar' })).gramsPerCup,
    ).toBe(180);
    await repository.update({ name: 'Azúcar' }, { gramsPerCup: 200 });
  });

  it('es idempotente: una segunda llamada no crea ni duplica nada', async () => {
    const res = await http()
      .post('/seed')
      .set('x-seed-key', seedKey())
      .expect(201);

    expect(res.body).toEqual({
      categories: { created: 0, skipped: CATEGORIES.length },
      ingredients: { created: 0, skipped: INGREDIENTS.length },
      recipes: { created: 0, skipped: RECIPES.length },
      admin: { created: 0, skipped: 1 },
      demoUser: { created: 0, skipped: 1, completed: 0 },
    });
    expect(await dataSource.getRepository(Recipe).count()).toBe(RECIPES.length);
    expect(await dataSource.getRepository(User).count()).toBe(2);
  });

  describe('usuario de demo que ya existía (registrado a mano)', () => {
    const demoEmail = 'demo-e2e@mealmap.test';
    const demoPassword = 'Demo-E2E-12345';
    const runSeed = async () =>
      (await http().post('/seed').set('x-seed-key', seedKey()).expect(201))
        .body;
    const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

    // Deja solo una cuenta vacía, como la que crea el registro
    const registerEmptyDemo = async () => {
      await dataSource.getRepository(User).delete({ email: demoEmail });
      await http()
        .post('/auth/register')
        .send({ email: demoEmail, password: demoPassword })
        .expect(201);
      const login = await http()
        .post('/auth/login')
        .send({ email: demoEmail, password: demoPassword })
        .expect(200);
      return auth(login.body.accessToken);
    };

    const countBought = async (headers: Record<string, string>) => {
      const list = await http()
        .get('/meal-plan/shopping-list')
        .set(headers)
        .expect(200);
      return list.body.items.filter((i: { bought: boolean }) => i.bought)
        .length;
    };

    it('lo completa (metas, plan, nevera y compras) y una segunda llamada no cambia nada', async () => {
      const headers = await registerEmptyDemo();
      const before = await dataSource.getRepository(User).findOneByOrFail({
        email: demoEmail,
      });

      const first = await runSeed();
      expect(first.demoUser).toEqual({ created: 0, skipped: 0, completed: 1 });

      const macros = await http()
        .get('/users/me/macros')
        .set(headers)
        .expect(200);
      expect(macros.body).toEqual({
        dailyCalories: 2000,
        dailyProtein: 150,
        dailyCarbs: 200,
        dailyFat: 67,
      });
      const plan = await http().get('/meal-plan').set(headers).expect(200);
      expect(plan.body.days).toHaveLength(7);
      const fridge = await http().get('/fridge').set(headers).expect(200);
      expect(fridge.body).toHaveLength(14);
      expect(await countBought(headers)).toBe(12);

      // No toca la contraseña ni el rol
      const after = await dataSource.getRepository(User).findOneOrFail({
        where: { email: demoEmail },
        select: { id: true, role: true, password: true },
      });
      expect(after.id).toBe(before.id);
      expect(after.role).toBe(Role.USER);

      const second = await runSeed();
      expect(second.demoUser).toEqual({ created: 0, skipped: 1, completed: 0 });
      const planAgain = await http().get('/meal-plan').set(headers).expect(200);
      expect(planAgain.body.id).toBe(plan.body.id);
      const fridgeAgain = await http().get('/fridge').set(headers).expect(200);
      expect(fridgeAgain.body).toHaveLength(14);
      expect(await countBought(headers)).toBe(12);
    });

    it('conserva las metas y el plan que el usuario ya tenía', async () => {
      const headers = await registerEmptyDemo();
      const ownGoals = {
        dailyCalories: 1800,
        dailyProtein: 120,
        dailyCarbs: 180,
        dailyFat: 50,
      };
      await http()
        .patch('/users/me/macros')
        .set(headers)
        .send(ownGoals)
        .expect(200);
      const ownPlan = await http()
        .post('/meal-plan/generate')
        .set(headers)
        .expect(201);

      const res = await runSeed();
      expect(res.demoUser).toEqual({ created: 0, skipped: 0, completed: 1 });

      const macros = await http()
        .get('/users/me/macros')
        .set(headers)
        .expect(200);
      expect(macros.body).toEqual(ownGoals);
      const plan = await http().get('/meal-plan').set(headers).expect(200);
      expect(plan.body.id).toBe(ownPlan.body.id);
      expect(plan.body.days).toHaveLength(7);
      const fridge = await http().get('/fridge').set(headers).expect(200);
      expect(fridge.body).toHaveLength(14);
      expect(await countBought(headers)).toBe(12);
    });
  });

  it('queda deshabilitado (403) si no hay SEED_KEY configurada', async () => {
    const original = process.env.SEED_KEY;
    delete process.env.SEED_KEY;
    try {
      const res = await http().post('/seed').set('x-seed-key', 'cualquiera');
      expect(res.status).toBe(403);
    } finally {
      process.env.SEED_KEY = original;
    }
  });
});
