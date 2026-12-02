import { MigrationInterface, QueryRunner } from 'typeorm';

// Paso a paso de cada receta; queda vacío (null) en las que ya existen
export class AddRecipeInstructions1796500000000 implements MigrationInterface {
  name = 'AddRecipeInstructions1796500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "recipes" ADD "instructions" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "recipes" DROP COLUMN "instructions"`);
  }
}
