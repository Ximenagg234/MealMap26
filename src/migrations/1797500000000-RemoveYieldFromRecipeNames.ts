import { MigrationInterface, QueryRunner } from 'typeorm';

const RENAMES: [string, string][] = [
  [
    'Crema de mantequilla de caramelo salado Estas cantidades dan para 25 macarons',
    'Crema de mantequilla de caramelo salado',
  ],
  [
    'Glaseado de canela (Esta cantidad da para 14 macarons',
    'Glaseado de canela',
  ],
  ['Pie de limón de 10 porciones aprox.', 'Pie de limón'],
];

// El rendimiento del glaseado solo estaba en el nombre: pasa a la descripción
const GLAZE_OLD = 'Receta de pastelería.';
const GLAZE_NEW =
  'Receta de pastelería: Glaseado de canela (Esta cantidad da para 14 macarons).';

export class RemoveYieldFromRecipeNames1797500000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const [from, to] of RENAMES) {
      await queryRunner.query(
        `UPDATE "recipes" SET "name" = $2 WHERE "name" = $1`,
        [from, to],
      );
    }
    await queryRunner.query(
      `UPDATE "recipes" SET "description" = $2 WHERE "name" = 'Glaseado de canela' AND "description" = $1`,
      [GLAZE_OLD, GLAZE_NEW],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "recipes" SET "description" = $1 WHERE "name" = 'Glaseado de canela' AND "description" = $2`,
      [GLAZE_OLD, GLAZE_NEW],
    );
    for (const [from, to] of RENAMES) {
      await queryRunner.query(
        `UPDATE "recipes" SET "name" = $1 WHERE "name" = $2`,
        [from, to],
      );
    }
  }
}
