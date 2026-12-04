import { InitialSchema1791735925232 } from './1791735925232-InitialSchema.js';
import { AddIngredientGramsPerUnit1791800000000 } from './1791800000000-AddIngredientGramsPerUnit.js';
import { AddLowerNameUniqueIndexes1791900000000 } from './1791900000000-AddLowerNameUniqueIndexes.js';
import { AddIngredientType1792000000000 } from './1792000000000-AddIngredientType.js';
import { AddShoppingChecks1796095350217 } from './1796095350217-AddShoppingChecks.js';
import { AddIngredientDietAndAllergens1796200000000 } from './1796200000000-AddIngredientDietAndAllergens.js';
import { AddUserPreferences1796300000000 } from './1796300000000-AddUserPreferences.js';
import { AddIngredientGramsPerCup1796400000000 } from './1796400000000-AddIngredientGramsPerCup.js';
import { AddRecipeInstructions1796500000000 } from './1796500000000-AddRecipeInstructions.js';

import { AddImagesAndRenameIngredients1796600000000 } from './1796600000000-AddImagesAndRenameIngredients.js';
import { AddRecipePhotos1796700000000 } from './1796700000000-AddRecipePhotos.js';
import { AddRecipeCoverPhotos1796800000000 } from './1796800000000-AddRecipeCoverPhotos.js';
import { AddPexelsCoverPhotos1796900000000 } from './1796900000000-AddPexelsCoverPhotos.js';
import { RemoveCoconutTruffleRecipe1797000000000 } from './1797000000000-RemoveCoconutTruffleRecipe.js';
import { RemoveEstimatedQuantityNote1797100000000 } from './1797100000000-RemoveEstimatedQuantityNote.js';
import { RenameOrangeButtercream1797200000000 } from './1797200000000-RenameOrangeButtercream.js';
import { RemoveChocolateFruitRecipe1797300000000 } from './1797300000000-RemoveChocolateFruitRecipe.js';
import { AddFavoriteRecipes1797400000000 } from './1797400000000-AddFavoriteRecipes.js';

// Migraciones de TypeORM, en orden. Al crear una nueva con `npm run migration:generate`,
// hay que importarla aquí y agregarla a la lista.
export const MIGRATIONS = [
  InitialSchema1791735925232,
  AddIngredientGramsPerUnit1791800000000,
  AddLowerNameUniqueIndexes1791900000000,
  AddIngredientType1792000000000,
  AddShoppingChecks1796095350217,
  AddIngredientDietAndAllergens1796200000000,
  AddUserPreferences1796300000000,
  AddIngredientGramsPerCup1796400000000,
  AddRecipeInstructions1796500000000,
  AddImagesAndRenameIngredients1796600000000,
  AddRecipePhotos1796700000000,
  AddRecipeCoverPhotos1796800000000,
  AddPexelsCoverPhotos1796900000000,
  RemoveCoconutTruffleRecipe1797000000000,
  RemoveEstimatedQuantityNote1797100000000,
  RenameOrangeButtercream1797200000000,
  RemoveChocolateFruitRecipe1797300000000,
  AddFavoriteRecipes1797400000000,
];
