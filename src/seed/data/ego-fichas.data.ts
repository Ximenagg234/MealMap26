import { EGO_INGREDIENTS, EGO_RECIPES } from './ego.data.js';
import { EGO_S2D_INGREDIENTS, EGO_S2D_RECIPES } from './ego-s2-docx.data.js';
import {
  EGO_S24P_INGREDIENTS,
  EGO_S24P_RECIPES,
} from './ego-s24-pages.data.js';
import { EGO_S3D_INGREDIENTS, EGO_S3D_RECIPES } from './ego-s3-docx.data.js';
import { EGO_S3P_INGREDIENTS, EGO_S3P_RECIPES } from './ego-s3-pages.data.js';
import type { IngredientSeed } from './ingredients.data.js';
import type { RecipeSeed } from './recipes.data.js';

// Varias fichas comparten ingredientes o preparaciones; vale la primera definición de cada nombre
function uniqueByName<T extends { name: string }>(items: T[]): T[] {
  const byName = new Map<string, T>();
  for (const item of items) {
    const key = item.name.toLowerCase();
    if (!byName.has(key)) byName.set(key, item);
  }
  return [...byName.values()];
}

// Preparaciones que aparecen en dos fichas con distinto nombre; se conserva una sola versión
const REPEATED = new Set(
  [
    'Alfajores de maicena con arequipe',
    'Cake de naranja y semillas de amapola',
    'Cheesecake con corazón de frutos rojos',
    'Chiffon de chocolate con ganache',
    'Dulce de guayaba en cascos',
    'Dulce de cabellito de papaya verde',
    'Galletas de avena, especias y pasas',
    'Galletas parmesanas de corte',
    'Ganache batido de coco y chocolate blanco',
    'Gelato de vainilla con yemas',
    'Genovesa de mojito con tres leches',
    'Leche asada con caramelo',
    'Manjar blanco valluno',
    'Sorbete de guanábana turbinado',
    'Sorbete de guayaba turbinado',
  ].map((name) => `${name} (al estilo Ego)`),
);

export const EGO_ALL_INGREDIENTS: IngredientSeed[] = uniqueByName([
  ...EGO_INGREDIENTS,
  ...EGO_S2D_INGREDIENTS,
  ...EGO_S3D_INGREDIENTS,
  ...EGO_S3P_INGREDIENTS,
  ...EGO_S24P_INGREDIENTS,
]);

export const EGO_ALL_RECIPES: RecipeSeed[] = uniqueByName([
  ...EGO_RECIPES,
  ...EGO_S2D_RECIPES,
  ...EGO_S3D_RECIPES,
  ...EGO_S3P_RECIPES.filter((recipe) => !REPEATED.has(recipe.name)),
  ...EGO_S24P_RECIPES,
]);
