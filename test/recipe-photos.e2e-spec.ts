import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './support/test-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const JPEG = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  Buffer.alloc(200_000, 1),
]);

describe('Fotos de recetas (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let recipeId: string;
  const http = () => request(app.getHttpServer());
  const auth = () => ({ Authorization: `Bearer ${adminToken}` });
  const upload = (id: string, data: Buffer) =>
    http()
      .put(`/recipes/${id}/photo`)
      .set(auth())
      .send({ data: data.toString('base64') });

  beforeAll(async () => {
    ({ app } = await createTestApp());
    await http()
      .post('/seed')
      .set('x-seed-key', process.env.SEED_KEY as string)
      .expect(201);
    const login = await http()
      .post('/auth/login')
      .send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      })
      .expect(200);
    adminToken = (login.body as { accessToken: string }).accessToken;
    const list = await http().get('/recipes').set(auth()).expect(200);
    recipeId = (list.body as { id: string }[])[0].id;
  });

  afterAll(async () => {
    await app.close();
  });

  const imageUrl = async () => {
    const detail = await http()
      .get(`/recipes/${recipeId}`)
      .set(auth())
      .expect(200);
    return (detail.body as { imageUrl: string | null }).imageUrl;
  };

  it('guarda la foto, la muestra sin token y la reemplaza', async () => {
    const first = (await upload(recipeId, JPEG).expect(200)).body as {
      imageUrl: string;
    };
    expect(await imageUrl()).toBe(first.imageUrl);
    const shown = await http().get(first.imageUrl).expect(200);
    expect(shown.headers['content-type']).toBe('image/jpeg');
    expect(shown.body).toEqual(JPEG);

    // La ruta guardada se puede reenviar al editar la receta
    await http()
      .patch(`/recipes/${recipeId}`)
      .set(auth())
      .send({ imageUrl: first.imageUrl })
      .expect(200);

    await upload(recipeId, JPEG).expect(200);
    await http().get(first.imageUrl).expect(404);
  });

  it('quita la foto', async () => {
    const { imageUrl: path } = (await upload(recipeId, JPEG).expect(200))
      .body as { imageUrl: string };
    await http().delete(`/recipes/${recipeId}/photo`).set(auth()).expect(204);
    expect(await imageUrl()).toBeNull();
    await http().get(path).expect(404);
  });

  it('rechaza lo que no es una foto, las recetas que no existen y a quien no es ADMIN', async () => {
    await upload(recipeId, Buffer.from('hola')).expect(400);
    await upload(MISSING_ID, JPEG).expect(404);
    await http().delete(`/recipes/${MISSING_ID}/photo`).set(auth()).expect(404);
    await http()
      .put(`/recipes/${recipeId}/photo`)
      .send({ data: 'aG9sYQ==' })
      .expect(401);
  });
});
