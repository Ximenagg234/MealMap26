import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recipe } from '../recipes/entities/recipe.entity.js';
import { FavoriteRecipe } from './entities/favorite-recipe.entity.js';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(FavoriteRecipe)
    private readonly favorites: Repository<FavoriteRecipe>,
    @InjectRepository(Recipe)
    private readonly recipes: Repository<Recipe>,
  ) {}

  async list(userId: string): Promise<string[]> {
    const rows = await this.favorites.findBy({ userId });
    return rows.map((row) => row.recipeId);
  }

  // Marcar dos veces no es un error: el corazón queda puesto
  async add(userId: string, recipeId: string): Promise<void> {
    if (!(await this.recipes.existsBy({ id: recipeId }))) {
      throw new NotFoundException('No existe una receta con ese id');
    }
    await this.favorites.upsert({ userId, recipeId }, ['userId', 'recipeId']);
  }

  async remove(userId: string, recipeId: string): Promise<void> {
    await this.favorites.delete({ userId, recipeId });
  }
}
