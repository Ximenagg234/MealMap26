import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Ingredient } from '../../ingredients/entities/ingredient.entity.js';
import { Unit } from '../../recipes/enums/unit.enum.js';
import { MealPlan } from './meal-plan.entity.js';

// Una línea de la lista de compras que el usuario ya compró.
// La línea se identifica por ingrediente y unidad, igual que en la lista.
@Entity('shopping_checks')
@Unique(['mealPlanId', 'ingredientId', 'unit'])
export class ShoppingCheck {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  mealPlanId: string;

  // Al borrar el plan (por ejemplo, al generar uno nuevo) se borran sus marcas
  @ManyToOne(() => MealPlan, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mealPlanId' })
  mealPlan: MealPlan;

  @Column()
  ingredientId: string;

  @ManyToOne(() => Ingredient, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ingredientId' })
  ingredient: Ingredient;

  @Column({ type: 'enum', enum: Unit })
  unit: Unit;
}
