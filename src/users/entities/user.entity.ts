import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Allergen, DietType } from '../../ingredients/enums/diet.enum.js';
import { Role } from '../enums/role.enum.js';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  // select: false -> no se devuelve en las consultas a menos que se pida explícitamente
  @Column({ select: false })
  password: string;

  @Column({ type: 'enum', enum: Role, default: Role.USER })
  role: Role;

  @Column({ type: 'varchar', nullable: true, select: false })
  twoFASecret: string | null;

  @Column({ default: false })
  twoFAEnabled: boolean;

  // Metas diarias de macros (null hasta que el usuario las configure)
  @Column({ type: 'int', nullable: true })
  dailyCalories: number | null;

  @Column({ type: 'int', nullable: true })
  dailyProtein: number | null;

  @Column({ type: 'int', nullable: true })
  dailyCarbs: number | null;

  @Column({ type: 'int', nullable: true })
  dailyFat: number | null;

  // Restricciones alimentarias: se aplican solas a las recetas, a las sugerencias de la nevera y
  // al plan semanal. OMNIVORE significa sin restricción de dieta.
  @Column({ type: 'enum', enum: DietType, default: DietType.OMNIVORE })
  dietPreference: DietType;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  avoidedAllergens: Allergen[];

  // Falso hasta que la persona responde (aunque sea para decir que no tiene restricciones)
  @Column({ default: false })
  preferencesCompleted: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
