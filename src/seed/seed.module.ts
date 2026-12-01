import { Module } from '@nestjs/common';
import { FridgeModule } from '../fridge/fridge.module.js';
import { MealPlanModule } from '../meal-plan/meal-plan.module.js';
import { UsersModule } from '../users/users.module.js';
import { SeedBootstrap } from './seed.bootstrap.js';
import { SeedController } from './seed.controller.js';
import { SeedKeyGuard } from './seed-key.guard.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [UsersModule, MealPlanModule, FridgeModule],
  controllers: [SeedController],
  providers: [SeedService, SeedKeyGuard, SeedBootstrap],
})
export class SeedModule {}
