import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SeedService } from './seed.service.js';

// Carga los datos iniciales al arrancar, para que un despliegue nuevo (o una base recién
// creada) quede lista sin pasos manuales. El seed es idempotente: solo crea lo que falta.
//
// - En producción se ejecuta siempre, salvo que SEED_ON_START=false.
// - En desarrollo y pruebas solo si SEED_ON_START=true.
@Injectable()
export class SeedBootstrap implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedBootstrap.name);

  constructor(
    private readonly seedService: SeedService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.isEnabled()) return;
    if (!this.config.get('ADMIN_EMAIL') || !this.config.get('ADMIN_PASSWORD')) {
      this.logger.warn(
        'Seed omitido: faltan ADMIN_EMAIL y ADMIN_PASSWORD para crear el administrador',
      );
      return;
    }
    try {
      const summary = await this.seedService.run();
      this.logger.log(`Seed al arrancar: ${JSON.stringify(summary)}`);
    } catch (error) {
      // La API sigue arrancando; POST /seed permite reintentarlo
      this.logger.warn(
        `No se pudo cargar el seed: ${(error as Error).message}`,
      );
    }
  }

  private isEnabled(): boolean {
    const flag = this.config.get<string>('SEED_ON_START');
    if (flag === 'true') return true;
    if (flag === 'false') return false;
    return this.config.get<string>('NODE_ENV') === 'production';
  }
}
