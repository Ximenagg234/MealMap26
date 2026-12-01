import { MigrationInterface, QueryRunner } from 'typeorm';

// Tipo de ingrediente (frescos, proteínas, lácteos o despensa), que agrupa la lista de compras.
// Los ingredientes que ya existen se clasifican por nombre, con los mismos del seed;
// los demás quedan en PANTRY, que es el valor por defecto.
export class AddIngredientType1792000000000 implements MigrationInterface {
  name = 'AddIngredientType1792000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."ingredients_type_enum" AS ENUM('FRESH', 'PROTEIN', 'DAIRY', 'PANTRY')`,
    );
    await queryRunner.query(
      `ALTER TABLE "ingredients" ADD "type" "public"."ingredients_type_enum" NOT NULL DEFAULT 'PANTRY'`,
    );
    await queryRunner.query(
      `UPDATE "ingredients" SET "type" = 'FRESH' WHERE "name" IN ('Papa', 'Batata', 'Tomate', 'Cebolla', 'Ajo', 'Zanahoria', 'Brócoli', 'Espinaca', 'Pimiento', 'Aguacate', 'Banano', 'Yuca', 'Arracacha', 'Papa criolla', 'Plátano maduro', 'Plátano verde', 'Maíz dulce', 'Ahuyama', 'Habichuela', 'Champiñones', 'Lechuga', 'Pepino', 'Calabacín', 'Coliflor', 'Remolacha', 'Repollo', 'Cebolla larga', 'Cilantro', 'Limón', 'Mango', 'Papaya', 'Piña', 'Fresa', 'Mora', 'Manzana')`,
    );
    await queryRunner.query(
      `UPDATE "ingredients" SET "type" = 'PROTEIN' WHERE "name" IN ('Pechuga de pollo', 'Carne molida de res', 'Salmón', 'Atún en lata (al agua)', 'Tofu firme', 'Muslo de pollo (sin piel)', 'Sobrebarriga de res', 'Lomo de cerdo', 'Tilapia', 'Camarón')`,
    );
    await queryRunner.query(
      `UPDATE "ingredients" SET "type" = 'DAIRY' WHERE "name" IN ('Huevo', 'Leche', 'Yogur griego natural', 'Queso fresco', 'Queso mozzarella', 'Yogur natural', 'Mantequilla')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "ingredients" DROP COLUMN "type"`);
    await queryRunner.query(`DROP TYPE "public"."ingredients_type_enum"`);
  }
}
