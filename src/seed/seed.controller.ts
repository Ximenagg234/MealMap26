import { Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiHeader,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { SeedKeyGuard } from './seed-key.guard.js';
import { SeedService } from './seed.service.js';

@ApiTags('Seed')
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @UseGuards(SeedKeyGuard)
  @ApiHeader({
    name: 'x-seed-key',
    description: 'Debe coincidir con SEED_KEY del .env',
    required: true,
  })
  @ApiOperation({
    summary: 'Cargar los datos iniciales',
    description:
      'Crea las categorías, los ingredientes, las recetas (con sus ingredientes y macros por porción) y el usuario admin. Si están DEMO_USER_EMAIL y DEMO_USER_PASSWORD, también crea un usuario de demo con metas, plan semanal, nevera y compras marcadas; si ese usuario ya existe, solo le completa lo que le falta (metas, plan, nevera, compras) sin cambiar lo que ya tiene y lo cuenta en `completed`. Es idempotente: solo crea lo que no existe y nunca sobrescribe datos.',
  })
  @ApiCreatedResponse({
    description: 'Resumen de lo creado y de lo que ya existía',
    schema: {
      example: {
        categories: { created: 5, skipped: 0 },
        ingredients: { created: 77, skipped: 0 },
        recipes: { created: 81, skipped: 0 },
        admin: { created: 1, skipped: 0 },
        demoUser: { created: 1, skipped: 0, completed: 0 },
      },
    },
  })
  @ApiForbiddenResponse({ description: 'Falta el header x-seed-key, la llave es incorrecta o SEED_KEY no está configurada (seed deshabilitado)' })
  run() {
    return this.seedService.run();
  }
}
