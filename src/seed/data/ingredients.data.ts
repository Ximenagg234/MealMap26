import { IngredientType } from '../../ingredients/enums/ingredient-type.enum.js';
import { Allergen, DietType } from '../../ingredients/enums/diet.enum.js';
import { CORE_DIETARY, NO_RESTRICTIONS } from './dietary.data.js';
import { CUP_GRAMS } from './cup-weights.data.js';
import { EXTRA_INGREDIENTS } from './ingredients-extra.data.js';
import { NOTAS_INGREDIENTS } from './notas.data.js';
import { EGO_ALL_INGREDIENTS } from './ego-fichas.data.js';
import { PASTELERIA_INGREDIENTS } from './pasteleria.data.js';

export interface IngredientSeed {
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  // Peso aproximado de una unidad; solo se usa para calcular macros de recetas en 'unidad'
  gramsPerUnit?: number;
  // Peso de una taza (240 ml); lo completa cup-weights.data.ts
  gramsPerCup?: number;
  type: IngredientType;
  // Los ingredientes originales los clasifica dietary.data.ts; los nuevos lo traen en su fila
  diet?: DietType;
  allergens?: Allergen[];
}

// Valores aproximados por 100 g (ingredientes en crudo, salvo indicación)
const CORE_INGREDIENTS: IngredientSeed[] = [
  { name: 'Pechuga de pollo', type: IngredientType.PROTEIN, caloriesPer100g: 165, proteinPer100g: 31, carbsPer100g: 0, fatPer100g: 3.6 },
  { name: 'Carne molida de res', type: IngredientType.PROTEIN, caloriesPer100g: 176, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 10 },
  { name: 'Salmón', type: IngredientType.PROTEIN, caloriesPer100g: 208, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 13 },
  { name: 'Atún en lata (al agua)', type: IngredientType.PROTEIN, caloriesPer100g: 116, proteinPer100g: 26, carbsPer100g: 0, fatPer100g: 1 },
  { name: 'Huevo', type: IngredientType.DAIRY, caloriesPer100g: 143, proteinPer100g: 12.6, carbsPer100g: 0.7, fatPer100g: 9.5, gramsPerUnit: 50 },
  { name: 'Tofu firme', type: IngredientType.PROTEIN, caloriesPer100g: 144, proteinPer100g: 17, carbsPer100g: 3, fatPer100g: 9 },
  { name: 'Arroz blanco', type: IngredientType.PANTRY, caloriesPer100g: 365, proteinPer100g: 7.1, carbsPer100g: 80, fatPer100g: 0.7 },
  { name: 'Pasta', type: IngredientType.PANTRY, caloriesPer100g: 371, proteinPer100g: 13, carbsPer100g: 75, fatPer100g: 1.5 },
  { name: 'Avena', type: IngredientType.PANTRY, caloriesPer100g: 389, proteinPer100g: 16.9, carbsPer100g: 66.3, fatPer100g: 6.9 },
  { name: 'Pan integral', type: IngredientType.PANTRY, caloriesPer100g: 247, proteinPer100g: 13, carbsPer100g: 41, fatPer100g: 3.4 },
  { name: 'Lentejas', type: IngredientType.PANTRY, caloriesPer100g: 352, proteinPer100g: 24.6, carbsPer100g: 63.4, fatPer100g: 1.1 },
  { name: 'Frijoles negros', type: IngredientType.PANTRY, caloriesPer100g: 341, proteinPer100g: 21.6, carbsPer100g: 62.4, fatPer100g: 1.4 },
  { name: 'Garbanzos', type: IngredientType.PANTRY, caloriesPer100g: 364, proteinPer100g: 19, carbsPer100g: 61, fatPer100g: 6 },
  { name: 'Papa', type: IngredientType.FRESH, caloriesPer100g: 77, proteinPer100g: 2, carbsPer100g: 17, fatPer100g: 0.1 },
  { name: 'Batata', type: IngredientType.FRESH, caloriesPer100g: 86, proteinPer100g: 1.6, carbsPer100g: 20, fatPer100g: 0.1 },
  { name: 'Tomate', type: IngredientType.FRESH, caloriesPer100g: 18, proteinPer100g: 0.9, carbsPer100g: 3.9, fatPer100g: 0.2 },
  { name: 'Cebolla', type: IngredientType.FRESH, caloriesPer100g: 40, proteinPer100g: 1.1, carbsPer100g: 9.3, fatPer100g: 0.1 },
  { name: 'Ajo', type: IngredientType.FRESH, caloriesPer100g: 149, proteinPer100g: 6.4, carbsPer100g: 33, fatPer100g: 0.5 },
  { name: 'Zanahoria', type: IngredientType.FRESH, caloriesPer100g: 41, proteinPer100g: 0.9, carbsPer100g: 9.6, fatPer100g: 0.2 },
  { name: 'Brócoli', type: IngredientType.FRESH, caloriesPer100g: 34, proteinPer100g: 2.8, carbsPer100g: 6.6, fatPer100g: 0.4 },
  { name: 'Espinaca', type: IngredientType.FRESH, caloriesPer100g: 23, proteinPer100g: 2.9, carbsPer100g: 3.6, fatPer100g: 0.4 },
  { name: 'Pimiento', type: IngredientType.FRESH, caloriesPer100g: 31, proteinPer100g: 1, carbsPer100g: 6, fatPer100g: 0.3 },
  { name: 'Aguacate', type: IngredientType.FRESH, caloriesPer100g: 160, proteinPer100g: 2, carbsPer100g: 8.5, fatPer100g: 14.7 },
  { name: 'Banano', type: IngredientType.FRESH, caloriesPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 22.8, fatPer100g: 0.3 },
  { name: 'Leche', type: IngredientType.DAIRY, caloriesPer100g: 42, proteinPer100g: 3.4, carbsPer100g: 5, fatPer100g: 1 },
  { name: 'Yogur griego natural', type: IngredientType.DAIRY, caloriesPer100g: 59, proteinPer100g: 10, carbsPer100g: 3.6, fatPer100g: 0.4 },
  { name: 'Queso fresco', type: IngredientType.DAIRY, caloriesPer100g: 270, proteinPer100g: 18, carbsPer100g: 3, fatPer100g: 20 },
  { name: 'Aceite de oliva', type: IngredientType.PANTRY, caloriesPer100g: 884, proteinPer100g: 0, carbsPer100g: 0, fatPer100g: 100 },
  { name: 'Almendras', type: IngredientType.PANTRY, caloriesPer100g: 579, proteinPer100g: 21, carbsPer100g: 22, fatPer100g: 50 },
  { name: 'Mantequilla de maní', type: IngredientType.PANTRY, caloriesPer100g: 588, proteinPer100g: 25, carbsPer100g: 20, fatPer100g: 50 },

  // Proteínas
  { name: 'Muslo de pollo (sin piel)', type: IngredientType.PROTEIN, caloriesPer100g: 121, proteinPer100g: 19.7, carbsPer100g: 0, fatPer100g: 4.1 },
  { name: 'Sobrebarriga de res', type: IngredientType.PROTEIN, caloriesPer100g: 155, proteinPer100g: 21, carbsPer100g: 0, fatPer100g: 7.4 },
  { name: 'Lomo de cerdo', type: IngredientType.PROTEIN, caloriesPer100g: 143, proteinPer100g: 21, carbsPer100g: 0, fatPer100g: 5.7 },
  { name: 'Tilapia', type: IngredientType.PROTEIN, caloriesPer100g: 96, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 1.7 },
  { name: 'Camarón', type: IngredientType.PROTEIN, caloriesPer100g: 85, proteinPer100g: 20, carbsPer100g: 0.2, fatPer100g: 0.5 },
  { name: 'Queso mozzarella', type: IngredientType.DAIRY, caloriesPer100g: 254, proteinPer100g: 24, carbsPer100g: 2.8, fatPer100g: 16 },
  { name: 'Yogur natural', type: IngredientType.DAIRY, caloriesPer100g: 61, proteinPer100g: 3.5, carbsPer100g: 4.7, fatPer100g: 3.3 },
  { name: 'Frijol rojo', type: IngredientType.PANTRY, caloriesPer100g: 333, proteinPer100g: 23.6, carbsPer100g: 60, fatPer100g: 0.8 },
  { name: 'Arveja verde', type: IngredientType.PANTRY, caloriesPer100g: 81, proteinPer100g: 5.4, carbsPer100g: 14, fatPer100g: 0.4 },

  // Carbohidratos y granos
  { name: 'Arroz integral', type: IngredientType.PANTRY, caloriesPer100g: 370, proteinPer100g: 7.9, carbsPer100g: 77, fatPer100g: 2.9 },
  { name: 'Quinua', type: IngredientType.PANTRY, caloriesPer100g: 368, proteinPer100g: 14.1, carbsPer100g: 64.2, fatPer100g: 6.1 },
  { name: 'Harina de maíz precocida', type: IngredientType.PANTRY, caloriesPer100g: 350, proteinPer100g: 7, carbsPer100g: 77, fatPer100g: 1.5 },
  { name: 'Arepa de maíz', type: IngredientType.PANTRY, caloriesPer100g: 210, proteinPer100g: 4.5, carbsPer100g: 44, fatPer100g: 1.5, gramsPerUnit: 80 },
  { name: 'Tortilla de trigo', type: IngredientType.PANTRY, caloriesPer100g: 310, proteinPer100g: 8.3, carbsPer100g: 52, fatPer100g: 7.5, gramsPerUnit: 45 },
  { name: 'Yuca', type: IngredientType.FRESH, caloriesPer100g: 160, proteinPer100g: 1.4, carbsPer100g: 38, fatPer100g: 0.3 },
  { name: 'Arracacha', type: IngredientType.FRESH, caloriesPer100g: 100, proteinPer100g: 0.9, carbsPer100g: 24, fatPer100g: 0.2 },
  { name: 'Papa criolla', type: IngredientType.FRESH, caloriesPer100g: 75, proteinPer100g: 2, carbsPer100g: 17, fatPer100g: 0.3 },
  { name: 'Plátano maduro', type: IngredientType.FRESH, caloriesPer100g: 122, proteinPer100g: 1.3, carbsPer100g: 32, fatPer100g: 0.4 },
  { name: 'Plátano verde', type: IngredientType.FRESH, caloriesPer100g: 122, proteinPer100g: 1.3, carbsPer100g: 32, fatPer100g: 0.4 },
  { name: 'Maíz dulce', type: IngredientType.FRESH, caloriesPer100g: 86, proteinPer100g: 3.3, carbsPer100g: 19, fatPer100g: 1.4 },
  { name: 'Granola', type: IngredientType.PANTRY, caloriesPer100g: 450, proteinPer100g: 10, carbsPer100g: 64, fatPer100g: 18 },

  // Verduras y hierbas
  { name: 'Ahuyama', type: IngredientType.FRESH, caloriesPer100g: 26, proteinPer100g: 1, carbsPer100g: 6.5, fatPer100g: 0.1 },
  { name: 'Habichuela', type: IngredientType.FRESH, caloriesPer100g: 31, proteinPer100g: 1.8, carbsPer100g: 7, fatPer100g: 0.2 },
  { name: 'Champiñones', type: IngredientType.FRESH, caloriesPer100g: 22, proteinPer100g: 3.1, carbsPer100g: 3.3, fatPer100g: 0.3 },
  { name: 'Lechuga', type: IngredientType.FRESH, caloriesPer100g: 15, proteinPer100g: 1.4, carbsPer100g: 2.9, fatPer100g: 0.2 },
  { name: 'Pepino', type: IngredientType.FRESH, caloriesPer100g: 15, proteinPer100g: 0.7, carbsPer100g: 3.6, fatPer100g: 0.1 },
  { name: 'Calabacín', type: IngredientType.FRESH, caloriesPer100g: 17, proteinPer100g: 1.2, carbsPer100g: 3.1, fatPer100g: 0.3 },
  { name: 'Coliflor', type: IngredientType.FRESH, caloriesPer100g: 25, proteinPer100g: 1.9, carbsPer100g: 5, fatPer100g: 0.3 },
  { name: 'Remolacha', type: IngredientType.FRESH, caloriesPer100g: 43, proteinPer100g: 1.6, carbsPer100g: 9.6, fatPer100g: 0.2 },
  { name: 'Repollo', type: IngredientType.FRESH, caloriesPer100g: 25, proteinPer100g: 1.3, carbsPer100g: 5.8, fatPer100g: 0.1 },
  { name: 'Cebolla larga', type: IngredientType.FRESH, caloriesPer100g: 32, proteinPer100g: 1.8, carbsPer100g: 7.3, fatPer100g: 0.2 },
  { name: 'Cilantro', type: IngredientType.FRESH, caloriesPer100g: 23, proteinPer100g: 2.1, carbsPer100g: 3.7, fatPer100g: 0.5 },
  { name: 'Limón', type: IngredientType.FRESH, caloriesPer100g: 29, proteinPer100g: 1.1, carbsPer100g: 9.3, fatPer100g: 0.3, gramsPerUnit: 50 },

  // Frutas
  { name: 'Mango', type: IngredientType.FRESH, caloriesPer100g: 60, proteinPer100g: 0.8, carbsPer100g: 15, fatPer100g: 0.4 },
  { name: 'Papaya', type: IngredientType.FRESH, caloriesPer100g: 43, proteinPer100g: 0.5, carbsPer100g: 11, fatPer100g: 0.3 },
  { name: 'Piña', type: IngredientType.FRESH, caloriesPer100g: 50, proteinPer100g: 0.5, carbsPer100g: 13, fatPer100g: 0.1 },
  { name: 'Fresa', type: IngredientType.FRESH, caloriesPer100g: 32, proteinPer100g: 0.7, carbsPer100g: 7.7, fatPer100g: 0.3 },
  { name: 'Mora', type: IngredientType.FRESH, caloriesPer100g: 43, proteinPer100g: 1.4, carbsPer100g: 10, fatPer100g: 0.5 },
  { name: 'Manzana', type: IngredientType.FRESH, caloriesPer100g: 52, proteinPer100g: 0.3, carbsPer100g: 14, fatPer100g: 0.2 },

  // Grasas, frutos secos y otros
  { name: 'Aceite vegetal', type: IngredientType.PANTRY, caloriesPer100g: 884, proteinPer100g: 0, carbsPer100g: 0, fatPer100g: 100 },
  { name: 'Mantequilla', type: IngredientType.DAIRY, caloriesPer100g: 717, proteinPer100g: 0.9, carbsPer100g: 0.1, fatPer100g: 81 },
  { name: 'Maní', type: IngredientType.PANTRY, caloriesPer100g: 567, proteinPer100g: 26, carbsPer100g: 16, fatPer100g: 49 },
  { name: 'Nueces', type: IngredientType.PANTRY, caloriesPer100g: 654, proteinPer100g: 15, carbsPer100g: 14, fatPer100g: 65 },
  { name: 'Chía', type: IngredientType.PANTRY, caloriesPer100g: 486, proteinPer100g: 16.5, carbsPer100g: 42, fatPer100g: 31 },
  { name: 'Panela', type: IngredientType.PANTRY, caloriesPer100g: 380, proteinPer100g: 0.4, carbsPer100g: 96, fatPer100g: 0 },
  { name: 'Miel', type: IngredientType.PANTRY, caloriesPer100g: 304, proteinPer100g: 0.3, carbsPer100g: 82, fatPer100g: 0 },
  { name: 'Salsa de soya', type: IngredientType.PANTRY, caloriesPer100g: 53, proteinPer100g: 8, carbsPer100g: 4.9, fatPer100g: 0.6 },
];

// Catálogo completo con su clasificación de dieta y alérgenos
export const INGREDIENTS: IngredientSeed[] = [
  ...CORE_INGREDIENTS,
  ...EXTRA_INGREDIENTS,
  ...PASTELERIA_INGREDIENTS,
  ...NOTAS_INGREDIENTS,
  ...EGO_ALL_INGREDIENTS,
].map((ingredient) => ({
  ...(CORE_DIETARY[ingredient.name] ?? NO_RESTRICTIONS),
  ...(CUP_GRAMS[ingredient.name] ? { gramsPerCup: CUP_GRAMS[ingredient.name] } : {}),
  ...ingredient,
}));
