// Ruta con la que una receta apunta a su foto subida
export const photoPath = (id: string) => `/photos/${id}`;

// Lo que admite el campo imageUrl: una dirección https o la ruta de una foto subida
export const IMAGE_URL_PATTERN = /^(https:\/\/\S+|\/photos\/[0-9a-f-]{36})$/;
