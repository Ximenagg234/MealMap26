import { INestApplication, ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';

// Configuración compartida por main.ts y las pruebas de integración
export function configureApp(app: INestApplication): void {
  // Las fotos de las recetas llegan dentro del JSON y pasan del límite por defecto
  (app as NestExpressApplication).useBodyParser('json', { limit: '1mb' });
  // Valida los DTOs y descarta campos que no estén declarados en ellos
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
}
