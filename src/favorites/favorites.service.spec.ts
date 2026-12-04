import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Recipe } from '../recipes/entities/recipe.entity.js';
import { FavoriteRecipe } from './entities/favorite-recipe.entity.js';
import { FavoritesService } from './favorites.service.js';

describe('FavoritesService', () => {
  const favorites = { findBy: vi.fn(), upsert: vi.fn(), delete: vi.fn() };
  const recipes = { existsBy: vi.fn() };
  const service = new FavoritesService(
    favorites as unknown as Repository<FavoriteRecipe>,
    recipes as unknown as Repository<Recipe>,
  );

  beforeEach(() => vi.clearAllMocks());

  it('devuelve los ids de las recetas marcadas', async () => {
    favorites.findBy.mockResolvedValue([{ recipeId: 'r1' }]);
    await expect(service.list('u1')).resolves.toEqual(['r1']);
  });

  it('solo marca recetas que existen', async () => {
    recipes.existsBy.mockResolvedValueOnce(false);
    await expect(service.add('u1', 'r1')).rejects.toThrow(NotFoundException);
    recipes.existsBy.mockResolvedValueOnce(true);
    await service.add('u1', 'r1');
    expect(favorites.upsert).toHaveBeenCalledTimes(1);
  });

  it('quita la marca', async () => {
    await service.remove('u1', 'r1');
    expect(favorites.delete).toHaveBeenCalledWith({
      userId: 'u1',
      recipeId: 'r1',
    });
  });
});
