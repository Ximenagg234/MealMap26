import { MigrationInterface, QueryRunner } from 'typeorm';

// Dieta y alérgenos de cada ingrediente, que sirven para marcar y filtrar las recetas.
// Los ingredientes que ya existen quedan como OMNIVORE y sin alérgenos (no se supone apto
// lo que no se sabe); el seed los clasifica al arrancar.
export class AddIngredientDietAndAllergens1796200000000 implements MigrationInterface {
  name = 'AddIngredientDietAndAllergens1796200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."ingredients_diet_enum" AS ENUM('VEGAN', 'VEGETARIAN', 'OMNIVORE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "ingredients" ADD "diet" "public"."ingredients_diet_enum" NOT NULL DEFAULT 'OMNIVORE'`,
    );
    await queryRunner.query(
      `ALTER TABLE "ingredients" ADD "allergens" text array NOT NULL DEFAULT '{}'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ingredients" DROP COLUMN "allergens"`,
    );
    await queryRunner.query(`ALTER TABLE "ingredients" DROP COLUMN "diet"`);
    await queryRunner.query(`DROP TYPE "public"."ingredients_diet_enum"`);
  }
}
