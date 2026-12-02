import { Allergen, DietType } from '../../ingredients/enums/diet.enum.js';

export interface Dietary {
  diet: DietType;
  allergens: Allergen[];
}

const { VEGAN, VEGETARIAN, OMNIVORE } = DietType;
const { GLUTEN, LACTOSE, EGG, NUTS, PEANUT, SOY, FISH, SHELLFISH } = Allergen;

const vegan = (...allergens: Allergen[]): Dietary => ({
  diet: VEGAN,
  allergens,
});
const vegetarian = (...allergens: Allergen[]): Dietary => ({
  diet: VEGETARIAN,
  allergens,
});
const omnivore = (...allergens: Allergen[]): Dietary => ({
  diet: OMNIVORE,
  allergens,
});

// Clasificación de los ingredientes originales del catálogo. Los que no aparecen aquí son
// veganos y sin alérgenos (frutas, verduras, legumbres, granos sin gluten, aceites…).
export const CORE_DIETARY: Record<string, Dietary> = {
  'Pechuga de pollo': omnivore(),
  'Carne molida de res': omnivore(),
  Salmón: omnivore(FISH),
  'Atún en lata (al agua)': omnivore(FISH),
  'Muslo de pollo (sin piel)': omnivore(),
  'Sobrebarriga de res': omnivore(),
  'Lomo de cerdo': omnivore(),
  Tilapia: omnivore(FISH),
  Camarón: omnivore(SHELLFISH),
  Huevo: vegetarian(EGG),
  Leche: vegetarian(LACTOSE),
  'Yogur griego natural': vegetarian(LACTOSE),
  'Yogur natural': vegetarian(LACTOSE),
  'Queso fresco': vegetarian(LACTOSE),
  'Queso mozzarella': vegetarian(LACTOSE),
  Mantequilla: vegetarian(LACTOSE),
  Miel: vegetarian(),
  'Tofu firme': vegan(SOY),
  Pasta: vegan(GLUTEN),
  Avena: vegan(GLUTEN),
  'Pan integral': vegan(GLUTEN),
  'Tortilla de trigo': vegan(GLUTEN),
  Granola: vegan(GLUTEN, NUTS),
  Almendras: vegan(NUTS),
  Nueces: vegan(NUTS),
  Maní: vegan(PEANUT),
  'Mantequilla de maní': vegan(PEANUT),
  'Salsa de soya': vegan(SOY, GLUTEN),
};

export const NO_RESTRICTIONS: Dietary = { diet: VEGAN, allergens: [] };
