import { MigrationInterface, QueryRunner } from 'typeorm';

const OLD = 'Crema de mantequilla de naranja Esta cantidad da para 43 macarons';
const NEW = 'Crema de mantequilla de naranja';

export class RenameOrangeButtercream1797200000000 implements MigrationInterface {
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
