import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { Recipe } from '../src/recipes/entities/recipe.entity.js';
import { createTestApp } from './support/test-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';

describe('Favoritas (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  const http = () => request(app.getHttpServer());
  let recipeId: string;
  let mine: { Authorization: string };
  let theirs: { Authorization: string };

  const session = async (email: string) => {
    const credentials = { email, password: 'password123' };
    await http().post('/auth/register').send(credentials).expect(201);
    const login = await http()
      .post('/auth/login')
      .send(credentials)
      .expect(200);
    return { Authorization: `Bearer ${login.body.accessToken as string}` };
  };

  beforeAll(async () => {
    ({ app, dataSource } = await createTestApp());
    await http()
      .post('/seed')
      .set('x-seed-key', process.env.SEED_KEY as string)
      .expect(201);
    mine = await session('corazon@example.com');
    theirs = await session('sin-corazon@example.com');
    const [recipe] = await dataSource.getRepository(Recipe).find({ take: 1 });
    recipeId = recipe.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('marca, lista y quita una favorita sin afectar a otras personas', async () => {
    await http().put(`/favorites/${recipeId}`).set(mine).expect(204);
    await http().put(`/favorites/${recipeId}`).set(mine).expect(204);

    const listed = await http().get('/favorites').set(mine).expect(200);
    expect(listed.body).toEqual([recipeId]);
    const other = await http().get('/favorites').set(theirs).expect(200);
    expect(other.body).toEqual([]);

    await http().delete(`/favorites/${recipeId}`).set(mine).expect(204);
    const after = await http().get('/favorites').set(mine).expect(200);
    expect(after.body).toEqual([]);
  });

  it('rechaza una receta que no existe y las peticiones sin sesión', async () => {
    await http().put(`/favorites/${MISSING_ID}`).set(mine).expect(404);
    await http().put('/favorites/no-es-un-id').set(mine).expect(400);
    await http().get('/favorites').expect(401);
  });
});
