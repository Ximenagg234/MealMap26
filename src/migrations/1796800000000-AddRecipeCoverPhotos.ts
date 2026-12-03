import { MigrationInterface, QueryRunner } from 'typeorm';

// Portadas de uso libre (Unsplash y Wikimedia Commons) según el plato: patrón del nombre y foto.
// Solo llenan las recetas sin foto; las de Yen quedan para sus propias portadas.
const COVERS: [string, string][] = [
  [
    '^Bandeja paisa',
    'https://images.unsplash.com/photo-1723693407562-bb4fcae76797?w=1200&q=75&auto=format',
  ],
  [
    '^Sancocho',
    'https://images.unsplash.com/photo-1792427566393-5c55fb19adb7?w=1200&q=75&auto=format',
  ],
  [
    '^Ajiaco',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Ajiaco-santafere%C3%B1o.colombia.jpg/960px-Ajiaco-santafere%C3%B1o.colombia.jpg',
  ],
  [
    '^Changua',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Changua_%283279112887%29.jpg/960px-Changua_%283279112887%29.jpg',
  ],
  [
    '^Arepas? (antioqueña|de maíz|con queso|boyacense|santandereana)',
    'https://images.unsplash.com/photo-1587603366933-aa6947174c65?w=1200&q=75&auto=format',
  ],
  [
    '^Arepas? rellenas?',
    'https://images.unsplash.com/photo-1619683909099-03814b162136?w=1200&q=75&auto=format',
  ],
  [
    '^Empanadas',
    'https://images.unsplash.com/photo-1769254870299-338bfd99aabd?w=1200&q=75&auto=format',
  ],
  [
    '^Patacon',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Tostones_%2849717562193%29.jpg/960px-Tostones_%2849717562193%29.jpg',
  ],
  [
    '^Fr[ií]joles',
    'https://images.unsplash.com/photo-1602873520153-ec56ca3c205b?w=1200&q=75&auto=format',
  ],
  [
    '^Arroz con pollo',
    'https://images.unsplash.com/photo-1714383611437-485d97141913?w=1200&q=75&auto=format',
  ],
  [
    '^Arroz (chino|frito|oriental)',
    'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=1200&q=75&auto=format',
  ],
  [
    '^Ceviche',
    'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=1200&q=75&auto=format',
  ],
  [
    '^Flan',
    'https://images.unsplash.com/photo-1653988354010-39637252a2db?w=1200&q=75&auto=format',
  ],
  [
    '^Brownies?( |$)',
    'https://images.unsplash.com/photo-1636743715220-d8f8dd900b87?w=1200&q=75&auto=format',
  ],
  [
    '^Cheesecake.*(frutos rojos|fresa)',
    'https://images.unsplash.com/photo-1622621746668-59fb299bc4d7?w=1200&q=75&auto=format',
  ],
  [
    '^(Torta|Ponqué) de zanahoria',
    'https://images.unsplash.com/photo-1676300186098-9b5ae9916e3c?w=1200&q=75&auto=format',
  ],
  [
    '^(Torta |Ponqué )?(de )?[Tt]res leches',
    'https://images.unsplash.com/photo-1673974798330-23e8f4c9ae05?w=1200&q=75&auto=format',
  ],
  [
    '^Tiramis',
    'https://images.unsplash.com/photo-1766232333746-b0a2697d6d0d?w=1200&q=75&auto=format',
  ],
  [
    '^Pancakes',
    'https://images.unsplash.com/photo-1612182062633-9ff3b3598e96?w=1200&q=75&auto=format',
  ],
  [
    '^Waffles',
    'https://images.unsplash.com/photo-1568051243851-f9b136146e97?w=1200&q=75&auto=format',
  ],
  [
    '^Lasaña',
    'https://images.unsplash.com/photo-1709429790175-b02bb1b19207?w=1200&q=75&auto=format',
  ],
  [
    'carbonara',
    'https://images.unsplash.com/photo-1633337474564-1d9478ca4e2e?w=1200&q=75&auto=format',
  ],
  [
    '^(Pizza|Mini pizzas|Tortilla pizza)',
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&q=75&auto=format',
  ],
  [
    '^Hamburguesas? (de res|de carne|clásica)',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&q=75&auto=format',
  ],
  [
    '^Tacos (al pastor|de res|de carne|de birria)',
    'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=1200&q=75&auto=format',
  ],
  [
    '^Quesadillas?',
    'https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=1200&q=75&auto=format',
  ],
  [
    '^Bowl.*salmón',
    'https://images.unsplash.com/photo-1768326119213-e0ad875083a3?w=1200&q=75&auto=format',
  ],
  [
    '^Ensalada (c[eé]sar)',
    'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=1200&q=75&auto=format',
  ],
];

export class AddRecipeCoverPhotos1796800000000 implements MigrationInterface {
  name = 'AddRecipeCoverPhotos1796800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const [pattern, url] of COVERS) {
      await queryRunner.query(
        `UPDATE "recipes" SET "imageUrl" = $2 WHERE "imageUrl" IS NULL AND "name" ~* $1 AND "name" NOT LIKE '%al estilo Yen%'`,
        [pattern, url],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "recipes" SET "imageUrl" = NULL WHERE "imageUrl" = ANY($1)`,
      [COVERS.map(([, url]) => url)],
    );
  }
}
