// Para quién es apto un ingrediente. Una receta toma el valor más restrictivo de sus ingredientes.
export enum DietType {
  VEGAN = 'VEGAN', // sin ningún producto animal
  VEGETARIAN = 'VEGETARIAN', // sin carnes ni pescados, pero con lácteos, huevo o miel
  OMNIVORE = 'OMNIVORE', // carnes, pescados y mariscos (también el valor por defecto: no se supone apto)
}

// Alérgenos y sensibilidades frecuentes. Son valores aproximados: revisa siempre la etiqueta del producto.
export enum Allergen {
  GLUTEN = 'GLUTEN', // trigo, avena (por contaminación cruzada), cebada y centeno
  LACTOSE = 'LACTOSE', // leche y sus derivados
  EGG = 'EGG',
  NUTS = 'NUTS', // frutos secos de árbol: almendras, nueces, pistachos
  PEANUT = 'PEANUT',
  SOY = 'SOY',
  FISH = 'FISH',
  SHELLFISH = 'SHELLFISH',
  SESAME = 'SESAME',
}
