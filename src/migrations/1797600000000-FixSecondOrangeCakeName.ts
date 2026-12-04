import { MigrationInterface, QueryRunner } from 'typeorm';

const OLD = 'Torta de naranja2';
const NEW = 'Torta de naranja 2';

export class FixSecondOrangeCakeName1797600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "recipes" SET "name" = $2 WHERE "name" = $1`,
      [OLD, NEW],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "recipes" SET "name" = $1 WHERE "name" = $2`,
      [OLD, NEW],
    );
  }
}
