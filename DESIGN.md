# DESIGN.md — Guía de diseño del frontend

> Documento compartido del equipo. Es la fuente de verdad visual para construir el frontend de la app de nutrición. Si algo no está aquí, mantener coherencia con lo que ya existe en el proyecto antes de inventar.

## 0. Cómo usar este documento

- Leerlo completo antes de crear o modificar cualquier pantalla o componente.
- Los valores de color, radios y espaciado son **tokens propuestos**, derivados de las referencias. Definirlos UNA sola vez (variables CSS / `tailwind.config`) y nunca escribir hex sueltos en componentes.
- Si el proyecto ya tiene un sistema de tokens, adaptar este documento a él en lugar de duplicarlo, y avisar de las diferencias.
- Mobile-first: diseñar para 375×812 y escalar hacia arriba. Las referencias usan ese artboard.

## 1. Referencias y qué se toma de cada una

| Referencia | Qué aprovechar |
|---|---|
| **Healthy Food – Mobile App UI Kit** (mokupoku, Envato) | Contraste oscuro/claro: fondo carbón en hero y detalle, tarjetas blancas de esquina muy redondeada, platos en foto circular sobre fondo oscuro, lista de recetas con miniatura redonda + estrellas + botón secundario, CTA oscuro de ancho completo ("See More Recipes"), tarjeta de detalle con 3 stats (kcal / carbs / proteína) |
| **Healthy Food Tracking Mobile Apps** (Envato) | Tablero diario: saludo + avatar, selector de días de la semana (círculos, día activo en color de marca), tarjeta "Today's Activity" con anillo de progreso y mini-barras de macros, lista de comidas del día (Breakfast/Lunch con kcal y hora) en tarjetas de color sólido, barra inferior con botón central de escaneo, pantalla de detalle con desglose nutricional en círculos y CTA "Add to Meal" |
| **Healthy Salad Guide – Mobile App UI Kit** (Envato) | Estética fresca y aireada: verde lima suave sobre fondo casi blanco, titular serif grande ("Eat Fresh, Eat Better"), píldoras de filtro (All / Detox / Power Bowl), etiquetas flotantes sobre foto ("Trending", "Chef Choice"), chips de dieta y exclusiones (Everything / Vegetarian / Vegan; Gluten / Dairy / Nuts), perfil con racha ("29-Day Streak"), nav inferior con ítem activo en círculo lima |
| **Dish Orbit Carousel** (21st.dev, @kedhareswer) | Carrusel de platos que giran en órbita con el scroll, bucle infinito en ambos sentidos, título con efecto de barrido en dos pesos tipográficos, banda de color que cambia por plato. Animación con GSAP + ScrollTrigger; React + Tailwind; soporta claro y oscuro |

**Mezcla resultante:** base clara y fresca (Salad Guide) + tablero de seguimiento claro con tarjetas de color (Tracking) + momentos oscuros y fotográficos para hero y detalle de plato (Healthy Food) + un componente "wow" de plato en órbita (Dish Orbit) usado con moderación.

## 2. Principios

1. **La comida es la protagonista.** Fotografía real de platos, recortada o en círculo, siempre grande y bien iluminada. La UI es neutra y la enmarca.
2. **Fresco, limpio, saludable.** Mucho aire, pocos bordes, jerarquía por tamaño y peso, no por adornos.
3. **Un color de marca, usado con intención.** El verde lima marca acción, progreso y estado activo. El resto es neutro.
4. **Datos legibles de un vistazo.** Calorías y macros se muestran con número grande + unidad pequeña + progreso visual.
5. **Una acción primaria por pantalla**, clara y al alcance del pulgar.
6. **Movimiento con propósito.** Animar para guiar, nunca para decorar. Respetar `prefers-reduced-motion`.

## 3. Tokens

### 3.1 Color (propuesta; ajustar al ver el producto final)

```
--brand-lime-500:   #A8E05A   /* acento principal, activo, progreso */
--brand-lime-300:   #CFF08F   /* tarjetas suaves, fondos de chip activo */
--brand-lime-100:   #EEF8DA   /* fondos de sección */
--brand-lime-700:   #5E8F1E   /* texto/ícono sobre lima claro (contraste) */

--accent-berry-700: #7A0F3F   /* tarjetas destacadas (comida del día), CTA secundario */
--accent-amber-500: #F5B301   /* estrellas, valoraciones */
--accent-red-500:   #E5484D   /* favorito (corazón), alertas, exclusiones */

--ink-900:          #14181B   /* texto principal, fondos oscuros */
--ink-700:          #2B3135   /* superficies oscuras (hero, detalle) */
--ink-500:          #5B656B   /* texto secundario */
--ink-300:          #A9B1B6   /* placeholders, deshabilitado */
--surface-0:        #FFFFFF   /* tarjetas */
--surface-50:       #F7F9F4   /* fondo de app (blanco verdoso) */
--surface-200:      #E6EBE1   /* bordes, divisores, anillos vacíos */
```

Reglas:
- Fondo de app `surface-50`; tarjetas `surface-0`; hero/detalle oscuros `ink-700` → `ink-900`.
- Texto sobre lima: usar `ink-900` o `brand-lime-700`, nunca blanco.
- Rojo SOLO para favorito, error y alérgenos/exclusiones.
- Cumplir contraste WCAG AA (4.5:1 texto, 3:1 elementos grandes/íconos).
- Implementar modo oscuro con los mismos tokens semánticos (`--bg`, `--card`, `--text`, `--muted`, `--primary`), no con colores duplicados por componente.

### 3.2 Tipografía

- **Titulares de impacto (hero, onboarding, secciones editoriales):** serif con carácter (p. ej. *Fraunces*, *DM Serif Display* o *Playfair Display*). Usar con moderación, 1 por pantalla.
- **Interfaz y datos:** sans geométrica limpia (p. ej. *Plus Jakarta Sans*, *Manrope* o *DM Sans*).
- Números de calorías/macros: sans, peso 700, `font-variant-numeric: tabular-nums`.
- Cargar fuentes gratuitas (Google Fonts / Fontsource), con `font-display: swap`.

Escala (móvil):

| Uso | Tamaño / interlínea | Peso |
|---|---|---|
| Display (serif) | 32–40 / 1.1 | 600 |
| H1 pantalla | 24 / 1.25 | 700 |
| H2 sección | 18 / 1.3 | 600 |
| Cuerpo | 15–16 / 1.5 | 400 |
| Etiqueta / chip | 12–13 / 1.3 | 600 |
| Micro (unidades, hora) | 11–12 / 1.3 | 500 |

### 3.3 Forma, espacio y elevación

- **Radios:** chips/píldoras `999px`; botones `16px`; tarjetas `24px`; hojas inferiores/modales `28–32px` arriba; fotos de plato `50%`.
- **Espaciado:** base 4px; usar 4/8/12/16/20/24/32. Margen lateral de pantalla 20px; separación entre tarjetas 12–16px; entre secciones 24px.
- **Sombras:** suaves y difusas (`0 8px 24px rgba(20,24,27,.08)`); en tarjetas planas preferir sin sombra + fondo diferenciado. Nada de bordes negros duros.
- **Iconos:** set único de trazo redondeado de 1.5–2px (p. ej. Lucide). No mezclar sets.
- **Área táctil mínima:** 44×44px.

## 4. Componentes clave

Construirlos como componentes reutilizables con variantes, no duplicar markup por pantalla.

1. **AppShell + BottomNav**: 4 destinos + botón central de **escaneo/añadir** elevado y circular en lima. Ítem activo = círculo lima con ícono oscuro; inactivos en `ink-300`. Respetar safe-area inferior.
2. **DaySelector**: fila de 7 círculos (L–D). Día activo relleno con color de marca (o berry), hoy con anillo. Scroll horizontal si hace falta.
3. **ActivityCard** ("Hoy"): anillo de progreso grande de calorías/proteína + 2–3 mini métricas (consumidas, quemadas) + barras finas de macros (grasas, proteína, carbos) con `actual/objetivo`. Fondo `brand-lime-300`.
4. **MealRow / MealCard**: miniatura circular, nombre, descripción corta, kcal, hora. Tarjeta de color sólido para la comida destacada (berry con texto blanco) y neutras para el resto.
5. **MacroStat / NutritionBreakdown**: círculos o chips con valor + unidad + etiqueta (Calorías, Proteína, Carbos, Grasas). Mismo orden y color por macro en toda la app.
6. **FilterPills**: scroll horizontal; activa = lima sólida, inactiva = blanca con borde `surface-200`.
7. **DietChip / AllergenChip**: seleccionable con check; exclusiones en rojo suave (`accent-red-500` al 12% de fondo).
8. **FoodCard**: foto grande de esquina 24px, etiqueta flotante superior ("Trending", "High Protein"), nombre, kcal, precio si aplica, botón "+" circular lima.
9. **RecipeListItem**: miniatura redonda, título, estrellas ámbar, valoración, favorito (corazón), botón secundario pequeño.
10. **DishDetail**: hero oscuro con plato circular grande, tarjeta blanca superpuesta con descripción, chips de ingredientes/alérgenos, 3–4 stats nutricionales y CTA ancho completo ("Añadir a mi comida").
11. **ProfileHeader**: avatar con anillo lima, nombre, "miembro desde", insignia de racha, tarjeta de objetivo actual, selector de dieta y exclusiones.
12. **DishOrbitCarousel** (ver §6).
13. **Estados**: skeletons con el mismo radio que el componente final, estados vacíos con ilustración/foto + frase + acción, errores en línea con rojo suave y texto claro.

## 5. Pantallas base

1. **Onboarding / Bienvenida**: foto grande de plato, titular serif, subtítulo breve, CTA lima. Barras de progreso segmentadas arriba si hay pasos.
2. **Login / Registro**: campos de 52px de alto, radio 16, etiqueta flotante o placeholder claro, "¿Olvidaste tu contraseña?", CTA lima.
3. **Inicio (Hoy)**: saludo + avatar, DaySelector, ActivityCard, lista de comidas del día.
4. **Descubrir / Recetas**: búsqueda, FilterPills, secciones "Para ti" y "Elección del chef" con FoodCard.
5. **Detalle de plato / receta**: ver DishDetail.
6. **Registro de comida / Escáner**: acceso desde el botón central de la nav.
7. **Progreso**: gráficos simples (barras/anillos) con la paleta de marca; sin cuadrículas pesadas.
8. **Perfil**: ver ProfileHeader, preferencias dietéticas, exclusiones, ajustes.

(Si el producto no tiene alguna de estas pantallas, omitirla; no inventar funcionalidad.)

## 6. Movimiento

- **Transiciones de interfaz:** 150–250 ms, easing `cubic-bezier(.2,.8,.2,1)`. Entradas con leve desplazamiento + fade; listas con stagger corto (≤ 40 ms por ítem).
- **Anillos y barras de progreso:** animar de 0 al valor al entrar en pantalla (≈ 600–800 ms), una sola vez.
- **DishOrbitCarousel:** plato actual sale y entra el siguiente en órbita guiado por el scroll; bucle infinito en ambos sentidos; título con barrido en dos pesos tipográficos; fondo/banda que cambia de color según el plato. Implementar con **GSAP + ScrollTrigger** (como la referencia). Usar en una única sección destacada (hero o "plato del día"), no en todas las pantallas. Precargar imágenes recortadas en WebP, tamaño acotado.
- **Accesibilidad de movimiento:** con `prefers-reduced-motion: reduce`, desactivar la órbita y el scroll-scrub y mostrar una lista/carrusel estático navegable con botones.
- Rendimiento: animar solo `transform` y `opacity`; evitar layout thrash; objetivo 60 fps en gama media.

## 7. Imágenes

- Platos reales, buena luz, fondo limpio; recortes en WebP/AVIF con transparencia cuando se usen en órbita.
- `aspect-ratio` fijo, `object-fit: cover`, `loading="lazy"` salvo en el primer pliegue, `alt` descriptivo.
- Usar solo imágenes con licencia propia o libres de derechos. No incrustar capturas ni assets de las referencias en el producto; son solo guía visual.

## 8. Accesibilidad y calidad

- Contraste AA, foco visible (anillo lima 2px con offset), navegación por teclado, `aria-label` en botones solo-ícono, estados `aria-selected` / `aria-current` en filtros, nav y selector de días.
- No transmitir información solo con color (macros y exclusiones llevan texto o ícono).
- Textos escalables (rem), sin truncar datos nutricionales críticos.
- Probar en 360, 375, 390 y 430 px de ancho, y en modo claro/oscuro.

## 9. Haz / No hagas

**Haz**
- Reutilizar componentes y tokens; una sola fuente de verdad.
- Mantener el orden y color de macros idénticos en toda la app.
- Dar a cada pantalla una acción primaria evidente.

**No hagas**
- Hex, tamaños o radios sueltos fuera de los tokens.
- Más de un titular serif ni más de un componente "wow" por pantalla.
- Mezclar sets de íconos ni estilos de ilustración.
- Sombras duras, bordes gruesos, degradados saturados o neón.
- Copiar literalmente pantallas, textos o imágenes de las referencias.

## 10. Criterios de aceptación visual

- A primera vista se percibe: fresco, limpio, saludable, comida en primer plano.
- Un solo color de marca dominante (lima) con berry y ámbar como apoyo.
- Todas las pantallas comparten tokens, tipografía, radios y barra de navegación.
- Cumple AA de contraste y funciona con `prefers-reduced-motion`.
- Sin diferencias de estilo entre componentes equivalentes en distintas pantallas.
