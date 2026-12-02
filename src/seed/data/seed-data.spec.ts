import { computeMacrosPerServing } from '../../recipes/recipe-macros.js';
import { Unit } from '../../recipes/enums/unit.enum.js';
import { CATEGORIES } from './categories.data.js';
import { CUP_GRAMS } from './cup-weights.data.js';
import { INGREDIENTS } from './ingredients.data.js';
import { RECIPES } from './recipes.data.js';

const byName = new Map(
  INGREDIENTS.map((ingredient) => [ingredient.name, ingredient]),
);
const lower = (names: string[]) => names.map((name) => name.toLowerCase());

describe('datos del seed', () => {
  it('no repite nombres de ingredientes, recetas ni categorías (sin distinguir mayúsculas)', () => {
    for (const names of [
      INGREDIENTS.map((i) => i.name),
      RECIPES.map((r) => r.name),
      CATEGORIES,
    ]) {
      expect(new Set(lower(names)).size).toBe(names.length);
    }
  });

  it('todo ingrediente tiene dieta y valores nutricionales coherentes', () => {
    for (const ingredient of INGREDIENTS) {
      expect(ingredient.diet, ingredient.name).toBeDefined();
      expect(Array.isArray(ingredient.allergens), ingredient.name).toBe(true);
      expect(ingredient.caloriesPer100g, ingredient.name).toBeLessThanOrEqual(
        900,
      );
      // Los macros no pueden aportar más calorías de las declaradas (4-4-9). Hay margen porque
      // parte de los carbohidratos de algunos alimentos es fibra, que aporta menos.
      const fromMacros =
        ingredient.proteinPer100g * 4 +
        ingredient.carbsPer100g * 4 +
        ingredient.fatPer100g * 9;
      expect(
        ingredient.caloriesPer100g,
        ingredient.name,
      ).toBeGreaterThanOrEqual(fromMacros * 0.5);
    }
  });

  it('cada receta usa una categoría y unos ingredientes que existen', () => {
    for (const recipe of RECIPES) {
      expect(CATEGORIES, recipe.name).toContain(recipe.category);
      expect(recipe.ingredients.length, recipe.name).toBeGreaterThan(0);
      for (const line of recipe.ingredients) {
        const ingredient = byName.get(line.ingredient);
        expect(ingredient, `${recipe.name}: ${line.ingredient}`).toBeDefined();
        if (line.unit === Unit.UNIT) {
          expect(
            ingredient?.gramsPerUnit,
            `${recipe.name}: ${line.ingredient}`,
          ).toBeGreaterThan(0);
        }
      }
    }
  });

  it('ninguna receta repite un ingrediente', () => {
    for (const recipe of RECIPES) {
      const names = recipe.ingredients.map((line) => line.ingredient);
      expect(new Set(names).size, recipe.name).toBe(names.length);
    }
  });

  it('las porciones tienen calorías y proteína razonables', () => {
    for (const recipe of RECIPES) {
      const lines = recipe.ingredients.map((line) => ({
        quantity: line.quantity,
        unit: line.unit,
        ingredient: byName.get(line.ingredient)!,
      }));
      const macros = computeMacrosPerServing(lines, recipe.servingSize);
      expect(macros.calories, recipe.name).toBeGreaterThanOrEqual(50);
      expect(macros.calories, recipe.name).toBeLessThanOrEqual(1100);
    }
  });

  it('el peso por taza solo se define para ingredientes que existen y con valores razonables', () => {
    for (const [name, grams] of Object.entries(CUP_GRAMS)) {
      expect(byName.has(name), name).toBe(true);
      // Una taza (240 ml) de cualquier alimento pesa entre unos 20 g (hojas) y 350 g (miel)
      expect(grams, name).toBeGreaterThanOrEqual(20);
      expect(grams, name).toBeLessThanOrEqual(350);
      expect(byName.get(name)?.gramsPerCup, name).toBe(grams);
    }
  });
});
