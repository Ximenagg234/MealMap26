import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { FridgeService } from '../fridge/fridge.service.js';
import { Ingredient } from '../ingredients/entities/ingredient.entity.js';
import { IngredientType } from '../ingredients/enums/ingredient-type.enum.js';
import { MealPlanService } from '../meal-plan/meal-plan.service.js';
import { Unit } from '../recipes/enums/unit.enum.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../users/enums/role.enum.js';
import { UsersService } from '../users/users.service.js';
import { SeedService } from './seed.service.js';

describe('SeedService (usuario de demo)', () => {
  let service: SeedService;

  const baseSummary = {
    categories: { created: 5, skipped: 0 },
    ingredients: { created: 77, skipped: 0 },
    recipes: { created: 81, skipped: 0 },
    admin: { created: 1, skipped: 0 },
    demoUser: { created: 0, skipped: 0 },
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

  const users = { existsBy: vi.fn(), create: vi.fn(), save: vi.fn() };
  const ingredients = { findBy: vi.fn() };
  const dataSource = {
    // El cuerpo de la transacción (catálogo y admin) lo cubre la prueba e2e del seed
    transaction: vi.fn(),
    getRepository: vi.fn(),
  };
  const usersService = { updateMacros: vi.fn() };
  const mealPlanService = {
    generate: vi.fn(),
    getShoppingList: vi.fn(),
    setBought: vi.fn(),
  };
  const fridgeService = { add: vi.fn() };

  const line = (name: string, type: IngredientType) => ({
    ingredientId: `id-${name}`,
    name,
    type,
    unit: Unit.GRAMS,
    quantity: 100,
    label: name,
    bought: false,
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    for (const key of Object.keys(env)) delete env[key];
    env.ADMIN_EMAIL = 'admin-test@example.com';
    env.ADMIN_PASSWORD = 'admin-test-password';

    dataSource.transaction.mockResolvedValue(structuredClone(baseSummary));
    dataSource.getRepository.mockImplementation((entity: unknown) =>
      entity === User ? users : entity === Ingredient ? ingredients : null,
    );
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

    expect(summary.demoUser).toEqual({ created: 0, skipped: 0 });
    expect(users.existsBy).not.toHaveBeenCalled();
    expect(usersService.updateMacros).not.toHaveBeenCalled();
  });

  it('crea el usuario de demo con metas, plan, nevera y compras marcadas', async () => {
    env.DEMO_USER_EMAIL = '  Demo-Test@Example.com ';
    env.DEMO_USER_PASSWORD = 'demo-test-password';
    users.existsBy.mockResolvedValue(false);
    ingredients.findBy.mockResolvedValue(
      Array.from({ length: 14 }, (_, i) => ({ id: `ing-${i}` })),
    );
    const types = Object.values(IngredientType);
    mealPlanService.getShoppingList.mockResolvedValue({
      weekStartDate: '2026-10-05',
      // 5 líneas de cada tipo, en desorden: solo deben marcarse las 3 primeras por nombre
      items: types.flatMap((type) =>
        ['e', 'b', 'd', 'a', 'c'].map((n) => line(`${type}-${n}`, type)),
      ),
    });

    const summary = await service.run();

    expect(summary.demoUser).toEqual({ created: 1, skipped: 0 });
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

  it('omite el usuario de demo si ya existe y no toca sus datos', async () => {
    env.DEMO_USER_EMAIL = 'demo-test@example.com';
    env.DEMO_USER_PASSWORD = 'demo-test-password';
    users.existsBy.mockResolvedValue(true);

    const summary = await service.run();

    expect(summary.demoUser).toEqual({ created: 0, skipped: 1 });
    expect(users.save).not.toHaveBeenCalled();
    expect(usersService.updateMacros).not.toHaveBeenCalled();
    expect(mealPlanService.generate).not.toHaveBeenCalled();
    expect(fridgeService.add).not.toHaveBeenCalled();
  });
});
