import { MigrationInterface, QueryRunner } from 'typeorm';

const NOTES = [
  ' La ficha decía «c/n»: las cantidades son estimadas.',
  ' Las cantidades son estimadas.',
];

export class RemoveEstimatedQuantityNote1797100000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const note of NOTES) {
      await queryRunner.query(
        `UPDATE "recipes" SET "description" = replace("description", $1, '') WHERE strpos("description", $1) > 0`,
        [note],
      );
    }
  }

  // Sin la nota ya no se sabe qué recetas la llevaban
  public async down(): Promise<void> {}
}
