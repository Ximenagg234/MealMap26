import { MigrationInterface, QueryRunner } from 'typeorm';

// Peso de una taza de cada ingrediente, para mostrar las recetas en tazas. Queda sin valor
// (null) en lo que ya existe; el seed lo completa al arrancar sin pisar lo que alguien ajustó.
export class AddIngredientGramsPerCup1796400000000 implements MigrationInterface {
  name = 'AddIngredientGramsPerCup1796400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ingredients" ADD "gramsPerCup" numeric(7,2)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "ingredients" DROP COLUMN "gramsPerCup"`);
  }
}
