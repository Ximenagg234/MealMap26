import { MigrationInterface, QueryRunner } from 'typeorm';

// Líneas de la lista de compras que el usuario ya compró; se borran con el plan al que pertenecen
export class AddShoppingChecks1796095350217 implements MigrationInterface {
  name = 'AddShoppingChecks1796095350217';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."shopping_checks_unit_enum" AS ENUM('g', 'ml', 'unidad')`,
    );
    await queryRunner.query(
      `CREATE TABLE "shopping_checks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "mealPlanId" uuid NOT NULL, "ingredientId" uuid NOT NULL, "unit" "public"."shopping_checks_unit_enum" NOT NULL, CONSTRAINT "UQ_5bd4bdd93c14ddd5974604985a6" UNIQUE ("mealPlanId", "ingredientId", "unit"), CONSTRAINT "PK_c204335bb854740a8099056f46f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "shopping_checks" ADD CONSTRAINT "FK_3c24dd987216284cf8e387fedd1" FOREIGN KEY ("mealPlanId") REFERENCES "meal_plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "shopping_checks" ADD CONSTRAINT "FK_5221e6f86664629e95961363206" FOREIGN KEY ("ingredientId") REFERENCES "ingredients"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shopping_checks" DROP CONSTRAINT "FK_5221e6f86664629e95961363206"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shopping_checks" DROP CONSTRAINT "FK_3c24dd987216284cf8e387fedd1"`,
    );
    await queryRunner.query(`DROP TABLE "shopping_checks"`);
    await queryRunner.query(`DROP TYPE "public"."shopping_checks_unit_enum"`);
  }
}
