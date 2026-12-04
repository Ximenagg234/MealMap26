import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Recipe } from '../../recipes/entities/recipe.entity.js';
import { User } from '../../users/entities/user.entity.js';

// Recetas que una persona marcó con corazón
@Entity('favorite_recipes')
export class FavoriteRecipe {
  @PrimaryColumn('uuid', {
    primaryKeyConstraintName: 'PK_favorite_recipes',
  })
  userId: string;

  @PrimaryColumn('uuid', {
    primaryKeyConstraintName: 'PK_favorite_recipes',
  })
  recipeId: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'userId',
    foreignKeyConstraintName: 'FK_favorite_recipes_user',
  })
  user: User;

  @ManyToOne(() => Recipe, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'recipeId',
    foreignKeyConstraintName: 'FK_favorite_recipes_recipe',
  })
  recipe: Recipe;
}
