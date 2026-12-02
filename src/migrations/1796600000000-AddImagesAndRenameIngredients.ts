import { MigrationInterface, QueryRunner } from 'typeorm';

const TAMALES = 'Tamales vallunos (al estilo Ego)';
const SANCOCHO = 'Sancocho express de lomo (al estilo Yen)';

// Foto opcional de las recetas. Además corrige datos ya cargados, que el seed no pisa:
// el chicharrón con su nombre y la salsa negra aparte de la inglesa.
export class AddImagesAndRenameIngredients1796600000000 implements MigrationInterface {
  name = 'AddImagesAndRenameIngredients1796600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "recipes" ADD "imageUrl" text`);
    await queryRunner.query(
      `UPDATE "ingredients" SET "name" = 'Chicharrón' WHERE "name" = 'Tocino de cerdo' AND NOT EXISTS (SELECT 1 FROM "ingredients" WHERE LOWER("name") = LOWER('Chicharrón'))`,
    );
    await queryRunner.query(
      `INSERT INTO "ingredients" ("name", "caloriesPer100g", "proteinPer100g", "carbsPer100g", "fatPer100g", "gramsPerCup", "type", "diet", "allergens") SELECT 'Salsa negra', 80, 1, 19, 0, 270, 'PANTRY', 'OMNIVORE', '{SOY}' WHERE NOT EXISTS (SELECT 1 FROM "ingredients" WHERE LOWER("name") = LOWER('Salsa negra'))`,
    );
    await queryRunner.query(
      `UPDATE "recipe_ingredients" SET "ingredientId" = (SELECT "id" FROM "ingredients" WHERE "name" = 'Salsa negra') WHERE "recipeId" IN (SELECT "id" FROM "recipes" WHERE "name" = $1) AND "ingredientId" IN (SELECT "id" FROM "ingredients" WHERE "name" = 'Salsa inglesa')`,
      [SANCOCHO],
    );
    await queryRunner.query(
      `INSERT INTO "recipe_ingredients" ("recipeId", "ingredientId", "quantity", "unit") SELECT r."id", i."id", 30, 'ml' FROM "recipes" r, "ingredients" i WHERE r."name" = $1 AND i."name" = 'Salsa negra' ON CONFLICT DO NOTHING`,
      [TAMALES],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "recipes" DROP COLUMN "imageUrl"`);
  }
}
