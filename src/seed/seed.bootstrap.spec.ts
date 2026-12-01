import { ConfigService } from '@nestjs/config';
import { SeedBootstrap } from './seed.bootstrap.js';
import { SeedService } from './seed.service.js';

describe('SeedBootstrap', () => {
  const seedService = { run: vi.fn() };
  const credentials = {
    ADMIN_EMAIL: 'admin@mealmap.test',
    ADMIN_PASSWORD: 'clave-segura',
  };
  const build = (values: Record<string, string>) =>
    new SeedBootstrap(
      seedService as unknown as SeedService,
      { get: (key: string) => values[key] } as unknown as ConfigService,
    );

  beforeEach(() => vi.resetAllMocks());

  it('en producción carga el seed sin configurar nada más', async () => {
    seedService.run.mockResolvedValue({});

    await build({
      NODE_ENV: 'production',
      ...credentials,
    }).onApplicationBootstrap();

    expect(seedService.run).toHaveBeenCalledTimes(1);
  });

  it('en desarrollo no hace nada por defecto', async () => {
    await build({
      NODE_ENV: 'development',
      ...credentials,
    }).onApplicationBootstrap();

    expect(seedService.run).not.toHaveBeenCalled();
  });

  it('SEED_ON_START=true lo activa fuera de producción', async () => {
    seedService.run.mockResolvedValue({});

    await build({
      NODE_ENV: 'development',
      SEED_ON_START: 'true',
      ...credentials,
    }).onApplicationBootstrap();

    expect(seedService.run).toHaveBeenCalledTimes(1);
  });

  it('SEED_ON_START=false lo desactiva en producción', async () => {
    await build({
      NODE_ENV: 'production',
      SEED_ON_START: 'false',
      ...credentials,
    }).onApplicationBootstrap();

    expect(seedService.run).not.toHaveBeenCalled();
  });

  it('se omite si faltan las credenciales del administrador', async () => {
    await build({ NODE_ENV: 'production' }).onApplicationBootstrap();

    expect(seedService.run).not.toHaveBeenCalled();
  });

  it('no detiene el arranque si la carga falla', async () => {
    seedService.run.mockRejectedValue(new Error('sin tablas'));

    await expect(
      build({
        NODE_ENV: 'production',
        ...credentials,
      }).onApplicationBootstrap(),
    ).resolves.toBeUndefined();
  });
});
