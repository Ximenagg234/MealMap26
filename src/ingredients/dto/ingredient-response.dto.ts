import { ApiProperty } from '@nestjs/swagger';
import { Allergen, DietType } from '../enums/diet.enum.js';
import { IngredientType } from '../enums/ingredient-type.enum.js';

// Clase solo para documentar en Swagger la forma de la respuesta.
export class IngredientResponse {
  /**
   * Id del ingrediente
   * @example 3262729e-49fe-4abd-9338-22d9ee8a9f38
   */
  id: string;

  /**
   * Nombre del ingrediente
   * @example "Huevo"
   */
  name: string;

  /**
   * Calorías por 100 g (kcal)
   * @example 143
   */
  caloriesPer100g: number;

  /**
   * Proteína por 100 g (g)
   * @example 12.6
   */
  proteinPer100g: number;

  /**
   * Carbohidratos por 100 g (g)
   * @example 0.7
   */
  carbsPer100g: number;

  /**
   * Grasas por 100 g (g)
   * @example 9.5
   */
  fatPer100g: number;

  // @ApiProperty explícito: el plugin de Swagger no puede inferir `nullable` de `| null`
  @ApiProperty({
    type: Number,
    nullable: true,
    example: 50,
    description: 'Peso aproximado de una unidad (g); null si no aplica',
  })
  gramsPerUnit: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 120,
    description: 'Peso de una taza (240 ml) en gramos; null si no se mide en tazas',
  })
  gramsPerCup: number | null;

  @ApiProperty({ enum: IngredientType, example: IngredientType.PROTEIN })
  type: IngredientType;

  @ApiProperty({ enum: DietType, example: DietType.OMNIVORE })
  diet: DietType;

  @ApiProperty({ enum: Allergen, isArray: true, example: [Allergen.FISH] })
  allergens: Allergen[];
}
