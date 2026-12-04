import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recipe } from '../recipes/entities/recipe.entity.js';
import { FavoriteRecipe } from './entities/favorite-recipe.entity.js';
import { FavoritesController } from './favorites.controller.js';
import { FavoritesService } from './favorites.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([FavoriteRecipe, Recipe])],
  controllers: [FavoritesController],
  providers: [FavoritesService],
})
export class FavoritesModule {}
