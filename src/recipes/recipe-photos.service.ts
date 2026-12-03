import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecipePhoto } from './entities/recipe-photo.entity.js';
import { Recipe } from './entities/recipe.entity.js';
import { photoPath } from './photo-path.js';

// Primeros bytes de cualquier archivo JPEG
const JPEG_START = Buffer.from([0xff, 0xd8, 0xff]);

@Injectable()
export class RecipePhotosService {
  constructor(
    @InjectRepository(RecipePhoto)
    private readonly photos: Repository<RecipePhoto>,
    @InjectRepository(Recipe) private readonly recipes: Repository<Recipe>,
  ) {}

  async replace(
    recipeId: string,
    base64: string,
  ): Promise<{ imageUrl: string }> {
    const data = Buffer.from(base64, 'base64');
    if (!data.subarray(0, JPEG_START.length).equals(JPEG_START)) {
      throw new BadRequestException('La foto debe ser un JPEG');
    }
    await this.ensureRecipeExists(recipeId);

    return this.photos.manager.transaction(async (manager) => {
      await manager.delete(RecipePhoto, { recipeId });
      const photo = await manager.save(
        manager.create(RecipePhoto, { recipeId, data }),
      );
      const imageUrl = photoPath(photo.id);
      await manager.update(Recipe, { id: recipeId }, { imageUrl });
      return { imageUrl };
    });
  }

  async remove(recipeId: string): Promise<void> {
    await this.ensureRecipeExists(recipeId);
    await this.photos.manager.transaction(async (manager) => {
      await manager.delete(RecipePhoto, { recipeId });
      await manager.update(Recipe, { id: recipeId }, { imageUrl: null });
    });
  }

  async read(id: string): Promise<Buffer> {
    const photo = await this.photos.findOneBy({ id });
    if (!photo) throw new NotFoundException('Foto no encontrada');
    return photo.data;
  }

  private async ensureRecipeExists(id: string): Promise<void> {
    if (!(await this.recipes.existsBy({ id }))) {
      throw new NotFoundException('Receta no encontrada');
    }
  }
}
