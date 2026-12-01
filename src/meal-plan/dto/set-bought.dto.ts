import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsUUID } from 'class-validator';
import { Unit } from '../../recipes/enums/unit.enum.js';

export class SetBoughtDto {
  @ApiProperty({
    example: '3262729e-49fe-4abd-9338-22d9ee8a9f38',
    description: 'Id del ingrediente de la línea de la lista de compras',
  })
  @IsUUID()
  ingredientId: string;

  @ApiProperty({
    enum: Unit,
    example: Unit.GRAMS,
    description:
      'Unidad de la línea: un mismo ingrediente puede aparecer en dos unidades',
  })
  @IsEnum(Unit)
  unit: Unit;

  @ApiProperty({
    example: true,
    description: 'true la marca como comprada y false le quita la marca',
  })
  @IsBoolean()
  bought: boolean;
}
