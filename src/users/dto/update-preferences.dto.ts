import { ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayUnique, IsArray, IsEnum, IsOptional } from 'class-validator';
import { Allergen, DietType } from '../../ingredients/enums/diet.enum.js';

// Restricciones alimentarias. Los dos campos son opcionales: enviar un cuerpo vacío sirve
// para decir que no se tiene ninguna restricción.
export class UpdatePreferencesDto {
  @ApiPropertyOptional({
    enum: DietType,
    example: DietType.VEGETARIAN,
    description:
      'VEGETARIAN deja fuera carnes y pescados; VEGAN también lácteos, huevo y miel; OMNIVORE no restringe',
  })
  @IsOptional()
  @IsEnum(DietType)
  dietPreference?: DietType;

  @ApiPropertyOptional({
    enum: Allergen,
    isArray: true,
    example: [Allergen.GLUTEN, Allergen.LACTOSE],
    description: 'Alérgenos que la persona evita; reemplaza la lista anterior',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(Allergen, { each: true })
  avoidedAllergens?: Allergen[];
}
