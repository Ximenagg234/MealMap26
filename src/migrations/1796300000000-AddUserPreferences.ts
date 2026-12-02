import { MigrationInterface, QueryRunner } from 'typeorm';

// Restricciones alimentarias de cada usuario. Las cuentas que ya existen quedan sin
// restricciones y sin responder, así que la aplicación se las pregunta en su próximo ingreso.
export class AddUserPreferences1796300000000 implements MigrationInterface {
  name = 'AddUserPreferences1796300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."users_dietpreference_enum" AS ENUM('VEGAN', 'VEGETARIAN', 'OMNIVORE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "dietPreference" "public"."users_dietpreference_enum" NOT NULL DEFAULT 'OMNIVORE'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "avoidedAllergens" text array NOT NULL DEFAULT '{}'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "preferencesCompleted" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "preferencesCompleted"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "avoidedAllergens"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "dietPreference"`);
    await queryRunner.query(`DROP TYPE "public"."users_dietpreference_enum"`);
  }
}
