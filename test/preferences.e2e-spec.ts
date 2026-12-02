import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createTestApp } from './support/test-app.js';

interface RecipeBody {
  id: string;
  name: string;
  diet: string;
  allergens: string[];
}

interface PlanBody {
  days: { meals: { recipe: { id: string } }[] }[];
}

describe('Restricciones alimentarias (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  const http = () => request(app.getHttpServer());
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  const goals = {
    dailyCalories: 2000,
    dailyProtein: 100,
    dailyCarbs: 250,
    dailyFat: 60,
  };

  const registerAndLogin = async (email: string) => {
    const password = 'password123';
    await http().post('/auth/register').send({ email, password }).expect(201);
    const login = await http()
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    return login.body.accessToken as string;
  };

  const preferences = (token: string, body: object) =>
    http().patch('/users/me/preferences').set(auth(token)).send(body);

  const recipesWhere = async (token: string, query: object) =>
    (await http().get('/recipes').query(query).set(auth(token)).expect(200))
      .body as RecipeBody[];

  const planRecipeIds = async (token: string) => {
    await http()
      .patch('/users/me/macros')
      .set(auth(token))
      .send(goals)
      .expect(200);
    await http().post('/meal-plan/generate').set(auth(token)).expect(201);
    const plan = (await http().get('/meal-plan').set(auth(token)).expect(200))
      .body as PlanBody;
    return new Set(
      plan.days.flatMap((day) => day.meals.map((meal) => meal.recipe.id)),
    );
  };

  let token: string;

  beforeAll(async () => {
    ({ app, dataSource } = await createTestApp());
    await http()
      .post('/seed')
      .set('x-seed-key', process.env.SEED_KEY as string)
      .expect(201);
    token = await registerAndLogin('maria@example.com');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET y PATCH /users/me/preferences', () => {
    it('exigen sesión', async () => {
      await http().get('/users/me/preferences').expect(401);
      await http().patch('/users/me/preferences').send({}).expect(401);
    });

    it('una cuenta nueva no tiene restricciones ni ha respondido', async () => {
      const res = await http()
        .get('/users/me/preferences')
        .set(auth(token))
        .expect(200);

      expect(res.body).toEqual({
        dietPreference: 'OMNIVORE',
        avoidedAllergens: [],
        preferencesCompleted: false,
      });
    });

    it('un cuerpo vacío significa "sin restricciones" y marca la pregunta como respondida', async () => {
      const res = await preferences(token, {}).expect(200);

      expect(res.body).toEqual({
        dietPreference: 'OMNIVORE',
        avoidedAllergens: [],
        preferencesCompleted: true,
      });
    });

    it('guarda la dieta y los alérgenos, y reemplaza la lista anterior', async () => {
      await preferences(token, {
        dietPreference: 'VEGETARIAN',
        avoidedAllergens: ['GLUTEN', 'LACTOSE'],
      }).expect(200);
      const res = await preferences(token, {
        avoidedAllergens: ['NUTS'],
      }).expect(200);

      // La dieta no cambia si no se envía; los alérgenos sí se reemplazan
      expect(res.body).toEqual({
        dietPreference: 'VEGETARIAN',
        avoidedAllergens: ['NUTS'],
        preferencesCompleted: true,
      });
    });

    it('responde 400 con valores desconocidos, repetidos o campos que no existen', async () => {
      for (const body of [
        { dietPreference: 'KETO' },
        { avoidedAllergens: ['POLEN'] },
        { avoidedAllergens: ['SOY', 'SOY'] },
        { avoidedAllergens: 'GLUTEN' },
        { color: 'rojo' },
      ]) {
        await preferences(token, body).expect(400);
      }
    });
  });

  describe('se aplican solas', () => {
    it('el plan semanal de una persona vegana solo usa recetas veganas', async () => {
      const vegan = await registerAndLogin('vegana@example.com');
      await preferences(vegan, { dietPreference: 'VEGAN' }).expect(200);
      const allowed = new Set(
        (await recipesWhere(vegan, { diet: 'VEGAN' })).map((r) => r.id),
      );

      const used = await planRecipeIds(vegan);

      expect(used.size).toBeGreaterThan(0);
      for (const id of used) expect(allowed.has(id)).toBe(true);
    });

    it('el plan evita los alérgenos indicados', async () => {
      const celiac = await registerAndLogin('celiaca@example.com');
      await preferences(celiac, {
        avoidedAllergens: ['GLUTEN', 'LACTOSE'],
      }).expect(200);
      const everything = await recipesWhere(celiac, {});
      const safe = new Set(
        everything
          .filter(
            (r) =>
              !r.allergens.includes('GLUTEN') &&
              !r.allergens.includes('LACTOSE'),
          )
          .map((r) => r.id),
      );

      const used = await planRecipeIds(celiac);

      for (const id of used) expect(safe.has(id)).toBe(true);
    });

    it('las sugerencias de la nevera no incluyen recetas que no las respetan', async () => {
      const person = await registerAndLogin('nevera@example.com');
      const ingredients = (
        await http().get('/ingredients').set(auth(person)).expect(200)
      ).body as { id: string; name: string }[];
      for (const name of ['Pechuga de pollo', 'Arroz blanco', 'Huevo']) {
        const ingredient = ingredients.find((i) => i.name === name)!;
        await http()
          .post('/fridge')
          .set(auth(person))
          .send({ ingredientId: ingredient.id })
          .expect(201);
      }
      const suggest = async () =>
        (
          await http()
            .get('/fridge/suggestions?maxMissing=5')
            .set(auth(person))
            .expect(200)
        ).body as { recipe: { id: string } }[];

      const before = await suggest();
      await preferences(person, { dietPreference: 'VEGETARIAN' }).expect(200);
      const after = await suggest();

      const vegetarian = new Set(
        (await recipesWhere(person, { diet: 'VEGETARIAN' })).map((r) => r.id),
      );
      expect(before.length).toBeGreaterThan(after.length);
      for (const suggestion of after) {
        expect(vegetarian.has(suggestion.recipe.id)).toBe(true);
      }
    });

    // Va al final: deja todos los ingredientes sin clasificar para que ninguna receta sea apta
    it('responde 400 si ninguna receta respeta las restricciones', async () => {
      const strict = await registerAndLogin('estricta@example.com');
      await preferences(strict, { dietPreference: 'VEGAN' }).expect(200);
      await http()
        .patch('/users/me/macros')
        .set(auth(strict))
        .send(goals)
        .expect(200);
      await dataSource.query(`UPDATE "ingredients" SET "diet" = 'OMNIVORE'`);

      const res = await http()
        .post('/meal-plan/generate')
        .set(auth(strict))
        .expect(400);

      expect(res.body.message).toMatch(/respeta tus restricciones/);
    });
  });
});
