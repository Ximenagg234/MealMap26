import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRecipePhotos1796700000000 implements MigrationInterface {
  name = 'AddRecipePhotos1796700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "recipe_photos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "recipeId" uuid NOT NULL, "data" bytea NOT NULL, CONSTRAINT "UQ_recipe_photos_recipeId" UNIQUE ("recipeId"), CONSTRAINT "PK_recipe_photos" PRIMARY KEY ("id"), CONSTRAINT "FK_66514db5eee8d14c9605a421a81" FOREIGN KEY ("recipeId") REFERENCES "recipes"("id") ON DELETE CASCADE)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "recipe_photos"`);
  }
}
