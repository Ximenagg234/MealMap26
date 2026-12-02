import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from '../../common/transformers/decimal.transformer.js';
import { Allergen, DietType } from '../enums/diet.enum.js';
import { IngredientType } from '../enums/ingredient-type.enum.js';

@Entity('ingredients')
// Índice único sobre LOWER("name"), creado por la migración AddLowerNameUniqueIndexes.
// synchronize: false porque TypeORM no sabe crear índices sobre expresiones; así tampoco lo borra.
@Index('IDX_ingredients_name_lower', { synchronize: false })
export class Ingredient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({
    type: 'numeric',
    precision: 7,
    scale: 2,
    transformer: decimalTransformer,
  })
  caloriesPer100g: number;

  @Column({
    type: 'numeric',
    precision: 7,
    scale: 2,
    transformer: decimalTransformer,
  })
  proteinPer100g: number;

  @Column({
    type: 'numeric',
    precision: 7,
    scale: 2,
    transformer: decimalTransformer,
  })
  carbsPer100g: number;

  @Column({
    type: 'numeric',
    precision: 7,
    scale: 2,
    transformer: decimalTransformer,
  })
  fatPer100g: number;

  // Peso aproximado de una unidad (g); necesario para recetas que usan 'unidad'
  @Column({
    type: 'numeric',
    precision: 7,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  gramsPerUnit: number | null;

  // Peso de una taza (240 ml) del ingrediente; permite mostrar las recetas en tazas
  @Column({
    type: 'numeric',
    precision: 7,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  gramsPerCup: number | null;

  // Agrupa la lista de compras y la nevera; los ingredientes nuevos empiezan en la despensa
  @Column({
    type: 'enum',
    enum: IngredientType,
    default: IngredientType.PANTRY,
  })
  type: IngredientType;

  // Para quién es apto; un ingrediente nuevo no se supone apto para nadie hasta que se indique
  @Column({ type: 'enum', enum: DietType, default: DietType.OMNIVORE })
  diet: DietType;

  // Alérgenos que contiene (se guardan como texto para poder consultarlos con operadores de arreglo)
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  allergens: Allergen[];
}
