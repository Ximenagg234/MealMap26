import { MigrationInterface, QueryRunner } from 'typeorm';

const NAME =
  'Fruta de chocolate (hongo de chocolate, Juliana Álvarez, mis notas)';

export class RemoveChocolateFruitRecipe1797300000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Los planes que la tenían asignada impedirían borrarla
    await queryRunner.query(
      `DELETE FROM "meal_plan_entries" WHERE "recipeId" IN (SELECT "id" FROM "recipes" WHERE "name" = $1)`,
      [NAME],
    );
    await queryRunner.query(`DELETE FROM "recipes" WHERE "name" = $1`, [NAME]);
  }

  // La receta salió del catálogo, así que no hay nada que reponer
  public async down(): Promise<void> {}
}
