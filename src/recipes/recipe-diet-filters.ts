import { FindOperator, Raw } from 'typeorm';
import { Allergen, DietType } from '../ingredients/enums/diet.enum.js';

// Condiciones sobre el id de la receta que dejan fuera las que tengan algún ingrediente que no
// cumpla la dieta o que contenga alguno de los alérgenos. Los valores vienen validados como
// enum, por eso se pueden escribir directamente en la consulta.
export function buildDietFilters(
  diet?: DietType,
  excludeAllergens: Allergen[] = [],
): FindOperator<string>[] {
  const filters: FindOperator<string>[] = [];
  if (diet === DietType.VEGAN || diet === DietType.VEGETARIAN) {
    const excluded =
      diet === DietType.VEGAN ? `i."diet" <> 'VEGAN'` : `i."diet" = 'OMNIVORE'`;
    filters.push(withIngredient(excluded));
  }
  if (excludeAllergens.length > 0) {
    const list = excludeAllergens.map((allergen) => `'${allergen}'`).join(', ');
    filters.push(withIngredient(`i."allergens" && ARRAY[${list}]::text[]`));
  }
  return filters;
}

const withIngredient = (condition: string) =>
  Raw(
    (alias) =>
      `${alias} NOT IN (SELECT ri."recipeId" FROM "recipe_ingredients" ri JOIN "ingredients" i ON i."id" = ri."ingredientId" WHERE ${condition})`,
  );
