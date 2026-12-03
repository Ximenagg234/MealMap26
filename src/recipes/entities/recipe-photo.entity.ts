import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Recipe } from './recipe.entity.js';

// Foto subida de una receta. Va en tabla aparte para que las listas no carguen los bytes
@Entity('recipe_photos')
export class RecipePhoto {
  // Es también la dirección de la foto: al reemplazarla cambia, y así se puede guardar en caché
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  recipeId: string;

  @OneToOne(() => Recipe, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipeId' })
  recipe: Recipe;

  @Column({ type: 'bytea' })
  data: Buffer;
}
