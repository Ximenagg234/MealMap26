import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFavoriteRecipes1797400000000 implements MigrationInterface {
  name = 'AddFavoriteRecipes1797400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "favorite_recipes" ("userId" uuid NOT NULL, "recipeId" uuid NOT NULL, CONSTRAINT "PK_favorite_recipes" PRIMARY KEY ("userId", "recipeId"), CONSTRAINT "FK_favorite_recipes_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE, CONSTRAINT "FK_favorite_recipes_recipe" FOREIGN KEY ("recipeId") REFERENCES "recipes"("id") ON DELETE CASCADE)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "favorite_recipes"`);
  }
}
