# LINEAMIENTOS DE DESARROLLO — Taller GraphQL (Computación en Internet 3)

Documento de referencia para desarrollar y completar el proyecto. Reúne el enunciado, la rúbrica y las convenciones del repositorio base del docente. Leerlo completo antes de escribir código y volver a él al cerrar cada fase.

- **Facultad / curso:** Ingeniería, Universidad Icesi — Taller Backend NodeJS
- **Docente:** Gustavo Adolfo Gonzalez Medina
- **Entrega:** martes 1 de diciembre de 2026
- **Repositorio base (estilo del docente):** https://github.com/profe-gus/2026-2-graphql-basics

---

## 1. Objetivo

Traducir una aplicación backend existente, que hoy expone una **API REST** para gestionar usuarios y comentarios, a una **API GraphQL** con **Node.js y TypeScript**. La nueva API:

- Mantiene **todas** las funcionalidades de la original (no se pierde nada, no se inventa nada fuera de alcance).
- Permite CRUD sobre usuarios y sobre las entidades de negocio.
- Maneja autenticación (JWT) y autorización por roles.
- Aprovecha GraphQL para pedir solo los datos necesarios y reducir llamadas.

### Primer paso obligatorio: inventario de la app REST

Antes de diseñar el esquema, inspeccionar el código de la API REST original y completar esta tabla (guardarla en `docs/mapeo-rest-graphql.md`):

| Endpoint REST | Método | Rol requerido | Operación GraphQL | Tipo (Query/Mutation) |
|---|---|---|---|---|
| _(completar)_ | | | | |

Reglas: cada endpoint REST debe tener su equivalente GraphQL; se conservan las reglas de negocio y validaciones existentes; lo que no se logre migrar se documenta en el README (ver §12.2).

---

## 2. Requisitos funcionales (del enunciado)

### 2.1 Gestión de usuarios
- Roles: **superadmin** y **usuario regular**.
- El superadmin puede **crear, modificar y eliminar** usuarios.
- Todo usuario autenticado puede **ver la lista** de usuarios; **solo** el superadmin puede modificar o eliminar.

### 2.2 Módulo 1 — Gestión de proyectos (o la entidad principal de la app original)
- CRUD: el usuario autenticado crea, consulta, modifica y elimina **sus propios** registros.
- Los administradores (superadmin) pueden gestionar los registros de **cualquier** usuario.
- Los registros deben poder **vincularse** a elementos del módulo 2 (por ejemplo tareas, actividades, usuarios).

### 2.3 Módulo 2 — Entidad relacionada
- Entidad vinculable al módulo 1. Se define según la app REST original (comentarios, reacciones, tareas, etc.).
- Todas las operaciones sobre usuarios, comentarios o reacciones exigen autenticación.

### 2.4 Autenticación y autorización
- Registro y login con **JWT**.
- Rutas/operaciones CRUD protegidas con **autenticación y autorización** (guards).
- Sin token válido no se realiza ninguna operación, salvo `signup` y `login`.

### 2.5 Entrega
- Código en **GitHub** con README claro (configuración, ejecución, funcionalidad, lo no desarrollado y dificultades).
- **Despliegue en la nube** funcionando.
- **Archivo que permita revisar las funcionalidades** (colección de Postman, ver §12).

---

## 3. Rúbrica y qué significa en la práctica

| Criterio | Peso | Qué debe quedar demostrado |
|---|---|---|
| **Consultas y mutaciones** | 30 % | Todas las operaciones CRUD implementadas como Query/Mutation, con argumentos, paginación y relaciones resueltas |
| **Fragments** | 10 % | Fragments reutilizables en las operaciones de la colección/documentación, sin duplicar selecciones de campos |
| **Manejo de errores** | 10 % | Errores consistentes, con código y mensaje claros, en consultas y mutaciones; sin filtrar detalles internos |
| **Calidad del código y TypeScript** | 15 % | Código organizado por módulos, fuertemente tipado, comentado donde aporta |
| **Funcionalidad y validaciones** | 15 % | Todas las funcionalidades cumplidas y validación de entradas |
| **Seguridad (auth/authz)** | 10 % | Acceso protegido a rutas y operaciones CRUD, con roles y propiedad de los recursos |
| **Documentación y presentación** | 10 % | README de ejecución, listado de operaciones y tipos de documentos que reciben, presentación clara |

Las secciones 8 a 14 bajan cada criterio a reglas concretas. Antes de cerrar, recorrer el checklist del §16.

---

## 4. Stack (igual al repositorio base)

No cambiar versiones mayores ni reemplazar librerías; si hace falta una dependencia nueva, justificarla en el README.

- **Node.js 24**, gestor **pnpm**
- **NestJS 11** (`@nestjs/common`, `core`, `config`, `jwt`, `passport`, `typeorm`, `platform-express`)
- **GraphQL code-first** con `@nestjs/graphql` + `@nestjs/apollo` (Apollo Server, driver Express 5) y `graphql`
- **TypeORM** con **PostgreSQL** (`pg`)
- **Autenticación:** `passport`, `passport-jwt`, `@nestjs/jwt`, `bcrypt`
- **Validación:** `class-validator` + `class-transformer`
- **Calidad:** ESLint (typescript-eslint, type-checked) + Prettier (`singleQuote: true`, `trailingComma: all`)
- **TypeScript 5.x**, decoradores y metadata habilitados, `module: nodenext`

---

## 5. Convenciones tomadas del repositorio base

Replicar la forma de organizar y programar del docente.

### 5.1 Estructura de carpetas: un módulo por feature

```
src/
├── main.ts
├── app.module.ts
├── schema.gql                  # generado automáticamente (code-first), versionado
├── <feature>/
│   ├── <feature>.module.ts
│   ├── <feature>.resolver.ts   # solo expone operaciones y delega
│   ├── <feature>.service.ts    # lógica de negocio y acceso a datos
│   ├── dto/                    # *.input.ts (InputType + class-validator)
│   ├── entities/               # *.entity.ts (Entity de TypeORM + ObjectType)
│   └── types/                  # *-response.type.ts (tipos de respuesta)
└── user/                       # módulo de autenticación y usuarios
    ├── decorators/             # auth.decorator.ts, role-protected/
    ├── dto/                    # login, register, auth-response
    ├── entities/
    ├── enums/                  # valid-roles.enum.ts
    ├── guards/                 # graph-auth/, user-role/
    ├── interfaces/             # jwt.interface.ts
    ├── strategies/             # jwt.strategy.ts
    ├── user.module.ts / user.resolver.ts / user.service.ts
postman/                        # colección de Postman
test/
```

### 5.2 Patrones a seguir
- **Resolver delgado, servicio con la lógica.** El resolver recibe `@Args`, aplica `@Auth(...)` y llama al servicio.
- **Nombres de operación explícitos:** `@Query(() => X, { name: 'students' })`, `@Mutation(() => X, { name: 'createStudent' })`. Inputs como `createXxxInput` / `updateXxxInput`, tipos de respuesta `XxxResponse`.
- **Entidad + ObjectType en la misma clase** (`@Entity() @ObjectType()`), campos con `@Field(() => Tipo)` y `@Column(...)`.
- **DTOs** con `@InputType()` y decoradores de `class-validator`; `UpdateXxxInput extends PartialType(CreateXxxInput)`.
- **Decorador compuesto `@Auth(...roles)`** que combina `RoleProtected` + `GraphQlAuthGuard` + `UserRoleGuard`. Sin roles = solo autenticado.
- **Servicio con `Logger` y `handleException(error): never`** que registra el error, relanza las `HttpException` y traduce errores de BD (p. ej. código `23505` de unicidad) a mensajes claros.
- **Excepciones de Nest** (`NotFoundException`, `UnauthorizedException`, `ForbiddenException`, `BadRequestException`) en lugar de errores genéricos.
- **Transacciones con `QueryRunner`** cuando una operación modifica varias tablas (ver `updateV2` en el repo base).
- **Configuración por `.env`** con `ConfigModule.forRoot()`: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`.
- **`ValidationPipe` global** con `whitelist: true` y `forbidNonWhitelisted: true`.
- **JWT** firmado con `JwtService`, expiración de 1 hora, `JwtStrategy.validate` que consulta el usuario y rechaza tokens inválidos o usuarios inactivos.
- **Contraseñas** con `bcrypt` (10 rondas), 8 a 16 caracteres.
- **Colección de Postman** en `/postman` con variables (`baseUrl`, `email`, `password`) y scripts que guardan el token y los ids automáticamente.
- **README** con: arranque rápido, autenticación, tabla de operaciones con roles permitidos, reglas de entrada, ejemplo, Postman, scripts y limitaciones conocidas.
- **Estilo:** Prettier + ESLint del repo; comillas simples, coma final, `pnpm run lint` y `pnpm run format` antes de cada commit.

---

## 6. Modelo de roles y permisos

Roles (enum `ValidRoles`): `superadmin` y `user` (usuario regular). Supuestos a confirmar en §17.

| Operación | Público | Usuario regular | Superadmin |
|---|---|---|---|
| `signup`, `login` | ✔ | ✔ | ✔ |
| Listar / ver usuarios | ✘ | ✔ | ✔ |
| Crear / modificar / eliminar usuarios | ✘ | ✘ | ✔ |
| Crear registros del módulo 1 | ✘ | ✔ (propios) | ✔ |
| Ver / modificar / eliminar registros del módulo 1 | ✘ | Solo los propios | Todos |
| Crear / ver módulo 2 (comentarios, reacciones, etc.) | ✘ | ✔ | ✔ |
| Modificar / eliminar módulo 2 | ✘ | Solo los propios | Todos |

Reglas:
- `signup` **siempre** crea usuarios con rol regular. El primer superadmin se crea por semilla controlada por variables de entorno (ver §13), no por el `signup` público.
- La autorización tiene **dos niveles**: el rol (`@Auth(...)`) y la **propiedad del recurso** verificada en el servicio (dueño o superadmin, si no `ForbiddenException`). El repo base solo implementa el primer nivel; aquí se añade el segundo porque el enunciado lo exige.
- Un decorador de parámetro `@CurrentUser()` devuelve el usuario autenticado desde el contexto GraphQL.

---

## 7. Diseño del esquema GraphQL

- **Code-first**, esquema generado en `src/schema.gql` (versionado).
- Operaciones nombradas en `camelCase` y en inglés (`createProject`, `projects`, `removeComment`), igual que el repo base.
- Un `Query` de listado con **paginación** (`PaginationInput { limit, skip }`) y un `Query` de detalle por id.
- Las **relaciones** se exponen como campos (`project.owner`, `project.tasks`, `comment.author`) para que el cliente pida todo en una sola consulta. Resolver con `@ResolveField` o relaciones de TypeORM; evitar el problema N+1 (cargar con `relations`/`leftJoinAndSelect` o DataLoader si hay listas anidadas).
- **Mutaciones de borrado** devuelven un resultado explícito (`Boolean` o el objeto eliminado), documentado en el README.
- No exponer campos sensibles. **`password` nunca es `@Field`** y la columna usa `select: false`.
- Tipos de respuesta propios (`XxxResponse`) cuando la respuesta difiera de la entidad.
- Enums de GraphQL (`registerEnumType`) para valores cerrados como roles o estados.

---

## 8. Fragments (10 %)

Los fragments son parte de las consultas del cliente, por lo que se demuestran en los documentos de operaciones que se entregan:

- Crear `docs/operations/fragments.graphql` con fragments reutilizables por tipo, por ejemplo:
  ```graphql
  fragment UserBasic on User { id email fullName roles }
  fragment ProjectFields on Project {
    id
    name
    owner { ...UserBasic }
  }
  ```
- **Todas** las consultas y mutaciones de la colección de Postman y de `docs/operations/*.graphql` deben reutilizar estos fragments en lugar de repetir listas de campos.
- Incluir al menos un fragment anidado y uno aplicado en una mutación y en una query.
- En el README, una sección corta explica los fragments y dónde se usan.

---

## 9. Manejo de errores (10 %)

- Lanzar siempre excepciones de Nest con mensaje claro y accionable. Mapa mínimo:
  - sin token o token inválido → `UnauthorizedException`
  - rol o propiedad insuficiente → `ForbiddenException`
  - recurso inexistente → `NotFoundException`
  - entrada inválida o duplicada → `BadRequestException` / `ConflictException`
- Centralizar la traducción de errores de BD (p. ej. `23505` unicidad, `23503` llave foránea) en un `handleException` por servicio. **Todo** error no reconocido se relanza como `InternalServerErrorException` genérica; ningún `catch` puede dejar la operación en silencio (el repo base lo hace en `UserService.handleException`; aquí no).
- Configurar `formatError` en `GraphQLModule.forRoot` para entregar `message` y `extensions.code` consistentes y **ocultar stack traces** y detalles internos fuera de desarrollo.
- Verificar con una petición real qué `extensions.code` produce cada excepción y documentar la tabla de errores en el README.
- Los mensajes de login no revelan si falló el correo o la contraseña.
- Cada servicio registra los errores con `Logger`.

---

## 10. Validaciones (parte del 15 %)

- Todo `InputType` lleva decoradores de `class-validator`; la validación se aplica globalmente con `ValidationPipe`.
- Validar **anidados** (`@ValidateNested` + `@Type(() => X)`), que el repo base no hace en `GradeInput`.
- Validar tipos, rangos, longitudes, formato de correo, enums y UUIDs. Contraseña de 8 a 16 caracteres.
- `skip` admite 0; `limit` es positivo y tiene un máximo razonable.
- Normalizar correos (minúsculas, sin espacios).
- Mantener en una tabla del README las reglas de entrada por campo.

---

## 11. Seguridad (10 %)

- Toda operación está protegida con `@Auth(...)` salvo `signup` y `login`.
- Contraseñas con `bcrypt`; **nunca** se registran, se devuelven ni se incluyen en el JWT.
- `JWT_SECRET` largo y aleatorio, solo en variables de entorno. `.env` fuera de Git y `.env.example` versionado con valores de ejemplo.
- El payload del JWT contiene lo mínimo (`id`, `email`); los roles se leen de la BD en `JwtStrategy.validate`, así un cambio de rol surte efecto sin esperar a que expire el token.
- Verificar propiedad del recurso en el servicio (§6) en cada mutación y consulta de datos propios.
- Rechazar usuarios inactivos.
- CORS acotado al origen que corresponda en producción.
- Considerar límites de profundidad/complejidad de consultas si el tiempo alcanza; si no, documentarlo como limitación.

---

## 12. Documentación y archivo de revisión (10 %)

### 12.1 Colección de Postman (`postman/<nombre>.postman_collection.json`)
- Variables `baseUrl`, `email`, `password`.
- Carpetas por módulo: Auth, Users, Módulo 1, Módulo 2.
- Scripts de prueba que guardan automáticamente el `token` y los ids creados.
- Una petición por cada operación implementada, incluyendo **casos de error** (sin token, rol insuficiente, recurso ajeno, validación fallida) y un orden de ejecución que permita revisar todo de principio a fin.
- Usa los fragments del §8.
- Debe funcionar contra el despliegue en la nube cambiando solo `baseUrl`.

### 12.2 README
Estructura base (la del repo del docente) más lo que pide el enunciado:
1. Descripción del proyecto y funcionalidades.
2. Requisitos y arranque rápido (`pnpm install`, `.env`, `pnpm run start:dev`).
3. Variables de entorno.
4. Autenticación y roles.
5. Tabla de operaciones: nombre, tipo, roles permitidos.
6. **Tipos de documentos que reciben** las operaciones (inputs y reglas de validación) y ejemplo de uso.
7. Fragments.
8. Tabla de errores.
9. Postman.
10. URL del despliegue.
11. Scripts.
12. **Elementos no desarrollados y dificultades encontradas** (obligatorio por el enunciado, honesto y específico).

Idioma del README y de los comentarios: ver §17.

---

## 13. Despliegue en la nube

- Servicio de aplicación con **PostgreSQL gestionado** (Railway, Render, Fly.io o equivalente).
- Cambios necesarios respecto al repo base, que fija valores de desarrollo:
  - Puerto desde `process.env.PORT` (con 9000 como valor por defecto local).
  - `synchronize` controlado por variable de entorno (`DB_SYNC`), activo solo en desarrollo. En producción, preferir migraciones; si no hay tiempo, dejarlo documentado.
  - SSL hacia la BD cuando el proveedor lo exija (condicionado por variable de entorno).
  - `src/schema.gql` se genera en tiempo de ejecución: usar un `autoSchemaFile` que funcione en el contenedor (o `true` en memoria) para no depender de rutas de escritura.
- **Semilla del superadmin** idempotente al arrancar, con `SUPERADMIN_EMAIL` y `SUPERADMIN_PASSWORD` desde el entorno. No publicar contraseñas reales en el repositorio; usar credenciales de demostración exclusivas del proyecto y entregarlas al docente por el canal correspondiente.
- Mantener el playground/Apollo Sandbox accesible para la revisión, sabiendo que es una decisión consciente.
- Probar la colección de Postman contra el despliegue antes de entregar.

---

## 14. TypeScript y calidad del código (15 %)

- Tipado fuerte: tipar parámetros y retornos de servicios y resolvers; interfaces para payloads (`JwtPayload`) y contextos; **evitar `any`** en código nuevo (la regla de ESLint lo permite, pero el objetivo es no usarlo).
- No dejar imports sin usar, código muerto ni versiones duplicadas de métodos (p. ej. `update` y `updateV2`).
- Un módulo por responsabilidad; lógica en servicios, no en resolvers.
- Funciones pequeñas con un propósito claro; sin lógica duplicada.
- **Comentarios que explican el porqué** (reglas de negocio, decisiones de seguridad, casos límite). No comentar lo obvio ni dejar código comentado.
- Mensajes de error y logs claros.
- `pnpm run lint`, `pnpm run format` y `pnpm run build` sin errores antes de cada entrega parcial.
- Prueba manual completa con la colección de Postman. Nota: el repo base documenta que Jest no carga actualmente `@nestjs/graphql` (ciclo de módulos ES); no apoyar la verificación en pruebas unitarias a menos que se resuelva ese problema.

---

## 15. Plan de trabajo por fases (con puertas de validación)

Fecha límite: **1 de diciembre de 2026**. Cerrar cada fase antes de pasar a la siguiente.

1. **Descubrimiento.** Leer la app REST original, completar la tabla de mapeo (§1), confirmar puntos abiertos (§17). *Puerta:* mapeo completo y revisado.
2. **Base del proyecto.** Estructura de módulos, configuración, conexión a BD, `ValidationPipe`, `formatError`. *Puerta:* la app arranca y `/graphql` responde.
3. **Auth y usuarios.** `signup`, `login`, JWT, roles, `@Auth`, `@CurrentUser`, CRUD de usuarios con permisos. *Puerta:* matriz de permisos (§6) verificada para usuarios.
4. **Módulo 1.** CRUD con propiedad del recurso y acceso de superadmin. *Puerta:* casos propio/ajeno/superadmin verificados.
5. **Módulo 2 y relaciones.** Entidad relacionada, vínculos con el módulo 1, campos anidados. *Puerta:* consultas anidadas funcionan sin N+1 evidente.
6. **Errores y validaciones.** Revisión transversal de §9 y §10.
7. **Fragments, Postman y README.** §8 y §12.
8. **Despliegue.** §13 y prueba de la colección contra la nube.
9. **Revisión final.** Checklist del §16.

---

## 16. Checklist de cierre

**GraphQL (50 %)**
- [ ] Todos los endpoints REST tienen operación GraphQL equivalente
- [ ] CRUD completo de usuarios y módulos, con paginación en listados
- [ ] Relaciones resueltas como campos anidados
- [ ] Fragments reutilizados en todas las operaciones documentadas
- [ ] Errores consistentes con código y mensaje; sin stack traces expuestos

**Código y TypeScript (15 %)**
- [ ] Estructura por módulos como el repo base
- [ ] Sin `any` nuevos, sin imports sin usar, sin código muerto
- [ ] Comentarios útiles; lint, format y build limpios

**Funcionalidad y validaciones (15 %)**
- [ ] Todas las funcionalidades del enunciado
- [ ] Validación en todos los inputs, incluidos anidados

**Seguridad (10 %)**
- [ ] `@Auth` en todo salvo `signup`/`login`
- [ ] Matriz de permisos del §6 cumplida, con propiedad del recurso
- [ ] Contraseña nunca expuesta; secretos fuera de Git; `.env.example` presente

**Documentación y entrega (10 %)**
- [ ] README completo, incluyendo lo no desarrollado y dificultades
- [ ] Colección de Postman con casos felices y de error
- [ ] Despliegue en la nube funcionando y probado
- [ ] URL del despliegue y repositorio listos para entregar

---

## 17. Supuestos y puntos abiertos (confirmar y actualizar aquí)

1. **App REST original.** Su código no está en este documento: inspeccionarlo en la fase 1 y no asumir su dominio. El enunciado habla de usuarios, comentarios y reacciones, y de "proyectos (o cualquier entidad principal)" como módulo 1.
2. **Roles.** Se asumen `superadmin` y `user`; "administradores" del módulo 1 se interpreta como superadmin. El repo base usa `admin`, `teacher` y `super-user`; no copiar esos nombres.
3. **Visibilidad.** Un usuario regular ve solo sus propios registros del módulo 1; los de módulo 2 (comentarios, reacciones) se asumen visibles para todo usuario autenticado.
4. **Idioma.** Código, esquema GraphQL y mensajes de commit en inglés (como el repo base); README y comentarios en español. Cambiar aquí si el docente indica otra cosa.
5. **Proveedor de nube.** Por decidir (§13).
6. **Nombre de la entidad del módulo 2.** Se define con el inventario de la app REST.

Mientras un punto siga abierto, avanzar con el supuesto indicado, dejarlo señalado en el README y no bloquear el resto del trabajo.
