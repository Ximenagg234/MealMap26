import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { Allergen, DietType } from '../../ingredients/enums/diet.enum.js';

// Filtros opcionales del listado de recetas; se combinan entre sí
export class ListRecipesQueryDto {
  @ApiPropertyOptional({ description: 'Solo recetas de esta categoría' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    example: 'pollo',
    description: 'El nombre contiene este texto (sin distinguir mayúsculas)',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({
    example: 20,
    description: 'Tiempo de preparación máximo (minutos)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxPrepTime?: number;

  @ApiPropertyOptional({
    example: 500,
    description: 'Calorías por porción máximas',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxCalories?: number;

  @ApiPropertyOptional({
    example: 30,
    description: 'Proteína por porción mínima (g)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minProtein?: number;

  @ApiPropertyOptional({
    enum: [DietType.VEGETARIAN, DietType.VEGAN],
    description:
      'VEGETARIAN deja las recetas sin carnes ni pescados; VEGAN, las que además no llevan lácteos, huevo ni miel',
  })
  @IsOptional()
  @IsIn([DietType.VEGETARIAN, DietType.VEGAN])
  diet?: DietType;

  @ApiPropertyOptional({
    enum: Allergen,
    isArray: true,
    example: 'GLUTEN,LACTOSE',
    description:
      'Excluye las recetas que contienen alguno de estos alérgenos (separados por coma)',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string'
      ? value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : value,
  )
  @IsArray()
  @ArrayUnique()
  @IsEnum(Allergen, { each: true })
  excludeAllergens?: Allergen[];
}
