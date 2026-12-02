import { ApiProperty } from '@nestjs/swagger';
import { Allergen, DietType } from '../../ingredients/enums/diet.enum.js';

export class PreferencesResponseDto {
  @ApiProperty({ enum: DietType, example: DietType.OMNIVORE })
  dietPreference: DietType;

  @ApiProperty({ enum: Allergen, isArray: true, example: [Allergen.GLUTEN] })
  avoidedAllergens: Allergen[];

  /**
   * Si la persona ya respondió (aunque sea para decir que no tiene restricciones)
   * @example true
   */
  preferencesCompleted: boolean;
}
