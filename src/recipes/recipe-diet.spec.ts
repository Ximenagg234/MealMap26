import { Allergen, DietType } from '../ingredients/enums/diet.enum.js';
import { summarizeDiet } from './recipe-diet.js';

const item = (diet: DietType, ...allergens: Allergen[]) => ({
  diet,
  allergens,
});

describe('summarizeDiet', () => {
  it('una receta solo con ingredientes veganos es vegana', () => {
    expect(
      summarizeDiet([item(DietType.VEGAN), item(DietType.VEGAN, Allergen.SOY)]),
    ).toEqual({ diet: DietType.VEGAN, allergens: [Allergen.SOY] });
  });

  it('un lácteo o el huevo la vuelven vegetariana', () => {
    expect(
      summarizeDiet([
        item(DietType.VEGAN),
        item(DietType.VEGETARIAN, Allergen.EGG),
      ]).diet,
    ).toBe(DietType.VEGETARIAN);
  });

  it('una carne la vuelve omnívora, sin importar el orden', () => {
    expect(
      summarizeDiet([item(DietType.OMNIVORE), item(DietType.VEGETARIAN)]).diet,
    ).toBe(DietType.OMNIVORE);
    expect(
      summarizeDiet([item(DietType.VEGETARIAN), item(DietType.OMNIVORE)]).diet,
    ).toBe(DietType.OMNIVORE);
  });

  it('junta los alérgenos sin repetirlos y en orden', () => {
    const result = summarizeDiet([
      item(DietType.VEGAN, Allergen.NUTS, Allergen.GLUTEN),
      item(DietType.VEGAN, Allergen.GLUTEN),
    ]);

    expect(result.allergens).toEqual([Allergen.GLUTEN, Allergen.NUTS]);
  });

  it('sin ingredientes no hay restricciones', () => {
    expect(summarizeDiet([])).toEqual({ diet: DietType.VEGAN, allergens: [] });
  });
});
