import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Allergen, DietType } from '../enums/diet.enum.js';
import { IngredientType } from '../enums/ingredient-type.enum.js';

// Ningún alimento pasa de ~900 kcal ni de 100 g de un macro por cada 100 g
const MAX_PER_100G = 900;
const MAX_GRAMS_PER_UNIT = 5000;
const MAX_GRAMS_PER_CUP = 600;

export class CreateIngredientDto {
  @ApiProperty({
    example: 'Quinua',
    description: 'Nombre único (sin distinguir mayúsculas)',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @ApiProperty({
    example: 368,
    description: 'Calorías por 100 g (kcal), máximo 2 decimales',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  caloriesPer100g: number;

  @ApiProperty({
    example: 14.1,
    description: 'Proteína por 100 g (g), máximo 2 decimales',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  proteinPer100g: number;

  @ApiProperty({
    example: 64.2,
    description: 'Carbohidratos por 100 g (g), máximo 2 decimales',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  carbsPer100g: number;

  @ApiProperty({
    example: 6.1,
    description: 'Grasas por 100 g (g), máximo 2 decimales',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  fatPer100g: number;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    example: 50,
    description:
      "Peso aproximado de una unidad (g). Necesario para usar el ingrediente en 'unidad' dentro de una receta",
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_GRAMS_PER_UNIT)
  gramsPerUnit?: number | null;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    example: 120,
    description:
      'Peso de una taza (240 ml) del ingrediente en gramos. Permite ver las recetas en tazas; si no se envía, la receta se muestra en gramos',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_GRAMS_PER_CUP)
  gramsPerCup?: number | null;

  @ApiPropertyOptional({
    enum: IngredientType,
    example: IngredientType.PANTRY,
    description:
      'Tipo de ingrediente (frescos, proteínas, lácteos o despensa); agrupa la lista de compras. Si no se envía, es PANTRY',
  })
  @IsOptional()
  @IsEnum(IngredientType)
  type?: IngredientType;

  @ApiPropertyOptional({
    enum: DietType,
    example: DietType.VEGAN,
    description:
      'Para quién es apto: VEGAN, VEGETARIAN u OMNIVORE. Si no se envía, es OMNIVORE (no se supone apto)',
  })
  @IsOptional()
  @IsEnum(DietType)
  diet?: DietType;

  @ApiPropertyOptional({
    enum: Allergen,
    isArray: true,
    example: [Allergen.GLUTEN],
    description: 'Alérgenos que contiene el ingrediente',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(Allergen, { each: true })
  allergens?: Allergen[];
}
