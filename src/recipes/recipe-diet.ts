import { Allergen, DietType } from '../ingredients/enums/diet.enum.js';

export interface DietaryInfo {
  diet: DietType;
  allergens: Allergen[];
}

// Orden de menos a más restrictivo para quien lo consume: una receta toma el valor más
// restrictivo de sus ingredientes (un solo ingrediente con carne la vuelve omnívora).
const STRICTNESS: Record<DietType, number> = {
  [DietType.VEGAN]: 0,
  [DietType.VEGETARIAN]: 1,
  [DietType.OMNIVORE]: 2,
};

// Dieta y alérgenos de una receta a partir de los de sus ingredientes
export function summarizeDiet(ingredients: DietaryInfo[]): DietaryInfo {
  let diet = DietType.VEGAN;
  const allergens = new Set<Allergen>();
  for (const ingredient of ingredients) {
    if (STRICTNESS[ingredient.diet] > STRICTNESS[diet]) diet = ingredient.diet;
    for (const allergen of ingredient.allergens) allergens.add(allergen);
  }
  return { diet, allergens: [...allergens].sort() };
}

// Restricciones de una persona: su dieta y los alérgenos que evita
export interface DietaryPreferences {
  dietPreference: DietType;
  avoidedAllergens: Allergen[];
}

// Indica si una receta (con su dieta y alérgenos ya resumidos) cumple las restricciones
export function respectsPreferences(
  recipe: DietaryInfo,
  preferences: DietaryPreferences,
): boolean {
  const withinDiet =
    STRICTNESS[recipe.diet] <= STRICTNESS[preferences.dietPreference];
  const withoutAllergens = !recipe.allergens.some((allergen) =>
    preferences.avoidedAllergens.includes(allergen),
  );
  return withinDiet && withoutAllergens;
}
