# Recipia

Backend · API REST para la gestión de recetas de cocina y listas de la compra (Node.js, Express 5, MongoDB 8 y Mongoose 9).

Proyecto realizado por **Carmen Asensio**.

## Descripción y alcance

**Recipia** centraliza la gestión de recetas y sus pasos de elaboración, clasifica los ingredientes por secciones de supermercado estandarizadas (`INGREDIENT_SECTIONS`), aplica control de visibilidad granular (`public`, `friends` mediante usuarios autorizados y `private` para administradores) y permite a los administradores generar y gestionar listas de la compra consolidadas a partir de recetas, adaptando cantidades por comensales y convirtiendo unidades compatibles (`kg` ↔ `g` y `l` ↔ `ml`).

El sistema se ejecuta bajo el prefijo `/api` e integra autenticación mediante JWT (cabecera `Authorization: Bearer` o cookie `httpOnly`), consulta de categorías, CRUD y filtros de recetas (por nombre y por categoría, ordenadas alfabéticamente por nombre), reseñas de usuarios autenticados con acceso, eliminación de reseñas por administradores y gestión integral de listas de la compra.

## Usuarios y permisos

La aplicación tendrá dos roles de usuario: `user` y `admin`.

### Usuario (`user`)

El usuario registrado puede:

* Consultar recetas públicas.

* Consultar recetas con visibilidad `friends` cuando esté incluido en la lista de usuarios autorizados.

* Consultar las reseñas de las recetas a las que tenga acceso.

* Publicar reseñas en las recetas que pueda consultar.

No puede:

* Crear, modificar ni eliminar recetas o categorías.

* Crear, consultar ni gestionar listas de la compra (recibe `403 Forbidden`).

### Administrador (`admin`)

El administrador puede:

* Crear, consultar, modificar y eliminar recetas.

* Consultar todas las recetas, independientemente de su visibilidad.

* Gestionar las categorías.

* Gestionar los usuarios autorizados para consultar recetas.

* Eliminar cualquier reseña.

* Crear, consultar, modificar y eliminar listas de la compra.

* Añadir, modificar y eliminar ingredientes de las listas.

* Marcar ingredientes como comprados y gestionar el estado de compra de la lista.

### Registro y autenticación

La aplicación dispone de un sistema de registro e inicio de sesión.

Características:

* Las contraseñas se almacenarán cifradas mediante bcrypt.

* La autenticación se realizará mediante JWT.

* El registro público asignará siempre el rol `user`.

* No se permitirá que un usuario se asigne el rol `admin` durante el registro.

* Las rutas protegidas comprobarán que el usuario está autenticado.

* Las operaciones administrativas comprobarán que el usuario tiene el rol `admin`.

## Tecnologías y herramientas

* **Node.js** (`>= 22.18`) y **JavaScript con módulos ES** (`type: module`).

* **Express 5**: servidor HTTP, definición de rutas y middlewares.

* **MongoDB 8** y **Mongoose 9**: base de datos NoSQL, esquemas, modelos, validaciones, consultas y referencias.

* **bcrypt 6** y **jsonwebtoken 9**: hash de contraseñas y autenticación mediante JWT.

* **dotenv 18**, **cors** y **cookie-parser**: variables de entorno, CORS y lectura de cookies.

* **Vitest 2.1.9**: ejecución de pruebas unitarias.

* **JSDoc 4**: generación de documentación a partir de comentarios JSDoc.

* **Docker / Docker Compose**: ejecución coordinada de la API y MongoDB.

* **Postman**: colección de peticiones para probar los endpoints.

## Requisitos previos

* **Node.js** `>= 22.18` (el entorno Docker utiliza `node:24-slim`)

* **Docker** y **Docker Compose** (recomendados para levantar la API y MongoDB 8 de forma coordinada)

## Instalación

Sigue estos pasos para preparar el proyecto en tu entorno local:

1. **Clona el repositorio y entra en la carpeta del proyecto:**

```
git clone <url-del-repositorio>
cd recipia-backend

```

2. **Instala las dependencias del proyecto:**

```
npm install

```

3. **Crea el archivo de variables de entorno `.env`:**

```
cp .env.example .env

```

4. **Edita `.env`** y sustituye los valores de ejemplo (especialmente `JWT_SECRET` y las credenciales de MongoDB) antes de iniciar la aplicación.

## Variables de entorno

La configuración de la aplicación se centraliza en `src/config/env.js`. Al arrancar, el servidor comprueba que estén definidas las variables obligatorias (`JWT_SECRET`, `MONGO_HOST`, `MONGO_PORT`, `MONGO_USER`, `MONGO_PASSWORD` y `MONGO_DB`); si falta alguna, la aplicación lanza un error durante el inicio.

### Plantilla `.env.example`

```
NODE_ENV=development
APP_PORT=3000
FRONTEND_URL=http://localhost:5173

JWT_SECRET=cambia_esta_clave_secreta_por_una_segura

MONGO_HOST=mongo
MONGO_PORT=27017
MONGO_USER=recipia_user
MONGO_PASSWORD=recipia_password
MONGO_DB=recipia
MONGO_AUTH_SOURCE=admin

```

### Detalle de cada variable

| Variable | Obligatoria | Valor por defecto | Descripción | 
| ----- | ----- | ----- | ----- | 
| `NODE_ENV` | No | `development` | Entorno de ejecución (`development`, `production`, etc.). | 
| `APP_PORT` | No | `3000` | Puerto publicado en el equipo anfitrión (el contenedor escucha en el puerto `3000`). | 
| `FRONTEND_URL` | No | `http://localhost:5173` | Origen permitido para peticiones CORS. | 
| `JWT_SECRET` | Sí | — | Clave secreta empleada para firmar y verificar los tokens JWT. | 
| `MONGO_HOST` | Sí | — | Nombre o dirección del servidor MongoDB (`mongo` en Docker Compose). | 
| `MONGO_PORT` | Sí | — | Puerto de MongoDB. | 
| `MONGO_USER` | Sí | — | Usuario de conexión a MongoDB. | 
| `MONGO_PASSWORD` | Sí | — | Contraseña de conexión a MongoDB. | 
| `MONGO_DB` | Sí | — | Nombre de la base de datos. | 
| `MONGO_AUTH_SOURCE` | No | `admin` | Base de datos de autenticación de MongoDB. | 

> Mantén el archivo `.env` real privado y no lo subas al control de versiones.

## Cómo arrancar el proyecto

### Arranque con Docker Compose (recomendado)

`docker-compose.yml` coordina dos servicios y espera a que MongoDB supere su *healthcheck* antes de iniciar la API:

* `app`: construye la imagen desde `Dockerfile`, carga `.env`, publica `APP_PORT` hacia el puerto `3000` del contenedor y monta el proyecto como volumen.

* `mongo`: utiliza `mongo:8`, inicializa credenciales y base de datos, publica `MONGO_PORT` y conserva los datos en el volumen `mongo_data`. Además, monta `database/scripts` en `/docker-entrypoint-initdb.d` para ejecutar `01-seed.js` automáticamente cuando el volumen está vacío.

1. **Construye y levanta los servicios:**

```
docker compose up --build

```

2. **Comprueba que la API está operativa** consultando el endpoint de salud:

```
curl http://localhost:3000/api/health

```

*(Si modificaste `APP_PORT` en `.env`, sustituye `3000` por el puerto configurado).*

3. **Reiniciar desde cero ejecutando el seed de nuevo** (elimina el volumen `mongo_data`):

```
docker compose down -v && docker compose up --build

```

### Scripts disponibles en `package.json`

| Comando | Descripción | 
| ----- | ----- | 
| `npm run dev` | Inicia el servidor en modo desarrollo. | 
| `npm start` | Inicia la aplicación en modo estándar. | 
| `npm test` | Ejecuta Vitest en modo interactivo. | 
| `npm run test:run` | Ejecuta una pasada única de los tests. | 
| `npm run test:coverage` | Ejecuta los tests generando informe de cobertura. | 
| `npm run docs` | Genera la documentación de código con JSDoc. | 

## Cómo ejecutar los tests

El proyecto utiliza **Vitest 2.1.9** con variables de entorno de prueba definidas en `vitest.config.js` (los tests actuales son unitarios con mocks y no requieren levantar una instancia real de MongoDB).

* **Ejecutar todos los tests una vez (ideal en CI o comprobaciones rápidas):**

```
npm run test:run

```

* **Ejecutar Vitest en modo interactivo / observador:**

```
npm test

```

* **Ejecutar los tests con informe de cobertura:**

```
npm run test:coverage

```

## Guía rápida de uso

### Autenticación y sesión

Registra un usuario (`POST /api/auth/register`, siempre con rol `user`) o inicia sesión (`POST /api/auth/login`) para obtener el JWT en el cuerpo JSON y en la cookie `token`. Consulta el perfil activo con `GET /api/auth/me` o cierra sesión con `POST /api/auth/logout`.

### Consultar y filtrar recetas

Consulta las recetas accesibles según el rol y la visibilidad (`public`, `friends` o `private`) mediante `GET /api/recipe`. Puedes combinar los filtros `?name=` (búsqueda parcial insensible a mayúsculas/minúsculas) y `?category=` (por `slug`), obteniendo los resultados ordenados por `name` ascendente con la categoría poblada. Usa `GET /api/recipe/:id` para ver el detalle.

### Gestionar recetas y reseñas

Los usuarios con rol `admin` pueden crear (`POST /api/recipe`), modificar (`PATCH /api/recipe/:id`) y eliminar (`DELETE /api/recipe/:id`) recetas, así como borrar reseñas (`DELETE /api/recipe/:id/review/:reviewId`). Los usuarios autenticados con acceso a la receta pueden publicar reseñas mediante `POST /api/recipe/:id/review`.

### Gestionar listas de la compra (`admin`)

Las listas de la compra son exclusivas para administradores (`isAuthenticated` + `isAdmin`):

* **Generación desde recetas:** al crear una lista a partir de varias recetas, las cantidades de los ingredientes se escalan proporcionalmente según el número de comensales indicado para cada receta (por defecto su valor original `servings`), sin aplicar redondeos automáticos.

* **Consolidación y conversión de unidades:** se agrupan ingredientes con el mismo nombre y unidades compatibles realizando conversiones exclusivas entre `kg` ↔ `g` (`1 kg = 1.000 g`) y `l` ↔ `ml` (`1 l = 1.000 ml`). No se convierten entre sí medidas de peso y volumen ni unidades como `tbsp`, `tsp`, `pinch` o `unit`.

* **Agrupación y mantenimiento:** los artículos comparten las secciones de supermercado (`INGREDIENT_SECTIONS`) con las recetas. Una vez creada, la lista es independiente de las recetas de origen y permite consultar listas (filtrando, por ejemplo, las pendientes mediante `?purchaseList=false`), editar su nombre, añadir ingredientes manualmente (con cantidad y unidad opcionales), modificar artículos, marcarlos como comprados (`purchased`) y eliminar listas.

## Organización general del código

### Árbol de carpetas del proyecto

```
recipia-backend/
├── database/
│   └── scripts/
│       └── 01-seed.js
├── docs/
├── postman/
├── src/
│   ├── config/
│   │   ├── constants.js
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── category.controller.js
│   │   ├── recipe.controller.js
│   │   └── shoppingList.controller.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   └── error.middleware.js
│   ├── models/
│   │   ├── category.model.js
│   │   ├── recipe.model.js
│   │   ├── shoppingList.model.js
│   │   └── user.model.js
│   ├── repositories/
│   │   ├── category.repository.js
│   │   ├── recipe.repository.js
│   │   ├── shoppingList.repository.js
│   │   └── user.repository.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── category.routes.js
│   │   ├── recipe.routes.js
│   │   ├── router.js
│   │   └── shoppingList.routes.js
│   ├── utils/
│   │   ├── HttpError.js
│   │   └── permissions.js
│   └── index.js
└── test/
    ├── controllers/
    │   └── recipe.controller.test.js
    └── middlewares/
        ├── errorHandler.test.js
        ├── isAdmin.test.js
        ├── isAuthenticated.test.js
        ├── isAuthenticatedOptional.test.js
        └── notFound.test.js

```

El proyecto sigue una arquitectura por capas sin capa independiente de servicios:

| Carpeta / Archivo | Función principal | 
| ----- | ----- | 
| `src/routes/` | Definición de endpoints bajo `/api` y middlewares asociados (`auth`, `category`, `recipe`, `shoppingList`). | 
| `src/middlewares/` | Autenticación JWT (`isAuthenticated`, `isAuthenticatedOptional`), rol `isAdmin`, 404 y gestión centralizada de errores. | 
| `src/controllers/` | Lógica de negocio de autenticación, recetas, reseñas, categorías y listas de la compra. | 
| `src/repositories/` | Acceso y persistencia de datos sobre modelos Mongoose (`user`, `category`, `recipe`, `shoppingList`). | 
| `src/models/` | Esquemas Mongoose de `User`, `Category`, `Recipe` y `ShoppingList` (con subdocumentos embebidos). | 
| `src/config/` | Constantes (`INGREDIENT_SECTIONS`), lectura y validación de entorno (`env.js`) y conexión a MongoDB (`db.js`). | 
| `src/utils/` | `HttpError` y utilidades auxiliares (`permissions.js`). | 
| `database/scripts/` | Script `01-seed.js` con datos iniciales (usuarios, categorías, recetas y listas de compra) e índices para `mongosh` / Docker. | 
| `postman/` | Colección de peticiones agrupadas por funcionalidad. | 
| `test/` | Pruebas unitarias con Vitest para middlewares y controlador de recetas. | 

## Endpoints principales de la API

Todas las rutas cuelgan de `/api`:

* **Estado:** `GET /api/health`

* **Autenticación:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`

* **Recetas:** `GET /api/recipe` (soporta filtros `?name=` y `?category=`), `GET /api/recipe/:id`, `POST /api/recipe` (admin), `PATCH /api/recipe/:id` (admin), `DELETE /api/recipe/:id` (admin)

* **Reseñas:** `POST /api/recipe/:id/review` (autenticado con acceso), `DELETE /api/recipe/:id/review/:reviewId` (admin)

* **Categorías:** `GET /api/category`

* **Listas de la compra (admin):** rutas definidas en `src/routes/shoppingList.routes.js` para crear listas a partir de recetas, listar y filtrar listas (p. ej. `?purchaseList=false`), consultar detalle, actualizar datos de la lista, gestionar artículos manualmente (`items[]`), marcar artículos como comprados y eliminar listas.

## Alcance y limitaciones

* La creación, edición y eliminación de recetas, el borrado de reseñas y la gestión completa de listas de la compra están restringidas al rol `admin`; el registro público asigna siempre el rol `user`.

* En `PATCH /api/recipe/:id`, enviar `ingredients` o `steps` sustituye el array completo en lugar de actualizar elementos individuales.

* Una vez generada una lista de la compra a partir de recetas, los artículos calculados se almacenan directamente en la lista, por lo que modificaciones posteriores en las recetas de origen no alteran las listas ya creadas.

* Los tests actuales son unitarios con mocks y no levantan una instancia real de MongoDB.

## Documentación técnica

La **Memoria técnica del proyecto** detalla la comparativa frente a SQL, la arquitectura por capas, el modelo de datos (esquemas, subdocumentos embebidos, listas de la compra y secciones de supermercado), las reglas de visibilidad y matriz del seed, el manejo de errores, las pruebas automatizadas y los retos abordados. También puede consultar las peticiones en `postman/`.

## Posibles mejoras

* Añadir paginación y ordenación dinámica en los listados de recetas.

* Evolucionar el modelo de permisos para permitir que usuarios no administradores creen y gestionen sus propias recetas (`owner`).

* Implementar pruebas unitarias específicas para el controlador de listas de la compra y pruebas de integración con una instancia real o embebida de MongoDB (`MongoDB In-Memory Server`).

* Activar e integrar **Swagger** y desarrollar funcionalidades previstas como infografías de recetas, exportación a PDF y exportación de listas de la compra a TXT.