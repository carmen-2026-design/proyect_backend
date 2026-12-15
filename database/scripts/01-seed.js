
// Datos iniciales de Recipia.
//
// Mongo ejecuta este script automáticamente SOLO la primera vez que arranca
// con el volumen vacío (carpeta /docker-entrypoint-initdb.d).
//
// Para volver a ejecutarlo:
// docker compose down -v && docker compose up
//
// Se ejecuta con mongosh dentro del contenedor.
// "db" es la base de datos indicada en MONGO_INITDB_DATABASE.
//
// Todos los usuarios tienen la contraseña "Secreta-1".
// Guardamos directamente su hash bcrypt (coste 10).

const PASSWORD_HASH =
  "$2b$10$.kXu7LLre5ivPJvGtr2PNeomd4co7YHUUt32ZLaGLq.Ipr00BrnDq";

const now = new Date();

const daysAgo = (days) =>
  new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

// ─── Usuarios ────────────────────────────────────────────────────────────────

const karla = {
  _id: new ObjectId(),
  username: "Karla",
  email: "karla@recipia.dev",
  role: "admin",
};

const koldo = {
  _id: new ObjectId(),
  username: "Koldo",
  email: "koldo@recipia.dev",
  role: "admin",
};

const aurora = {
  _id: new ObjectId(),
  username: "Aurora",
  email: "aurora@ejemplo.com",
  role: "user",
};

const sofia = {
  _id: new ObjectId(),
  username: "Sofía",
  email: "sofia@ejemplo.com",
  role: "user",
};

const ander = {
  _id: new ObjectId(),
  username: "Ander",
  email: "ander@ejemplo.com",
  role: "user",
};

db.users.insertMany(
  [karla, koldo, aurora, sofia, ander].map((user) => ({
    ...user,
    password: PASSWORD_HASH,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(30),
    __v: 0,
  }))
);

// ─── Categorías ──────────────────────────────────────────────────────────────

const entrantes = {
  _id: new ObjectId(),
  name: "Entrantes",
  slug: "entrantes",
  description: "Platos para comenzar una comida.",
  isActive: true,
};

const ensaladas = {
  _id: new ObjectId(),
  name: "Ensaladas",
  slug: "ensaladas",
  description: "Ensaladas y platos frescos.",
  isActive: true,
};

const carnes = {
  _id: new ObjectId(),
  name: "Carnes",
  slug: "carnes",
  description: "Recetas elaboradas con carne.",
  isActive: true,
};

const pescados = {
  _id: new ObjectId(),
  name: "Pescados",
  slug: "pescados",
  description: "Platos de pescado y marisco.",
  isActive: true,
};

const pasta = {
  _id: new ObjectId(),
  name: "Pasta",
  slug: "pasta",
  description: "Recetas de pasta.",
  isActive: true,
};

const postres = {
  _id: new ObjectId(),
  name: "Postres",
  slug: "postres",
  description: "Dulces y postres caseros.",
  isActive: true,
};

db.categories.insertMany(
  [entrantes, ensaladas, carnes, pescados, pasta, postres].map(
    (category) => ({
      ...category,
      createdAt: daysAgo(30),
      updatedAt: daysAgo(30),
      __v: 0,
    })
  )
);

// ─── Funciones auxiliares ────────────────────────────────────────────────────

// Ingrediente embebido.
const ingredient = (
  name,
  quantity,
  unit,
  section,
  optional = false,
  observations = ""
) => ({
  name,
  quantity,
  unit,
  section,
  optional,
  ...(observations ? { observations } : {}),
});

// Paso de elaboración embebido.
const step = (order, description) => ({
  order,
  description,
});

// Usuario autorizado.
// Guardamos el identificador y el nombre de usuario.
const authorizedUser = (user) => ({
  userId: user._id,
  username: user.username,
});

// Reseña embebida.
// Guardamos también el nombre del usuario para mostrarlo sin populate.
const review = (user, text, days = 1) => ({
  userId: user._id,
  username: user.username,
  text,
  createdAt: daysAgo(days),
});

// Receta.
const recipe = (data, days = 10) => ({
  _id: new ObjectId(),
  ...data,
  createdAt: daysAgo(days),
  updatedAt: daysAgo(days),
  __v: 0,
});

// ─── Recetas ─────────────────────────────────────────────────────────────────

// Receta 1: pública.
// Cualquier persona puede consultarla, incluso sin iniciar sesión.

const tortillaPatatas = recipe(
  {
    name: "Tortilla de patatas",
    image: "http://localhost:3000/images/recipes/tortilla-patata.avif",
    description:
      "Tortilla de patatas tradicional, jugosa por dentro y dorada por fuera.",
    origin: "Receta de casa",
    url: "",
    category: entrantes._id,
    difficulty: "medium",
    preparationTime: 15,
    cookingTime: 25,
    servings: 4,
    notes: "Se puede preparar con o sin cebolla.",
    visibility: "public",
    authorizedUsers: [],

    ingredients: [
      ingredient("Patata", 600, "g", "fruit_vegetables"),
      ingredient("Huevo", 6, "unit", "dairy_eggs"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables", true),
      ingredient("Aceite de oliva", 200, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],

    steps: [
      step(1, "Pelar las patatas y cortarlas en rodajas finas."),
      step(2, "Cortar la cebolla en trozos pequeños."),
      step(3, "Freír las patatas y la cebolla a fuego medio hasta que estén tiernas."),
      step(4, "Batir los huevos y añadir las patatas escurridas."),
      step(5, "Cuajar la tortilla por ambos lados al gusto."),
    ],

    reviews: [
      review(aurora, "La receta de toda la vida. ¡Queda buenísima!", 5),
      review(sofia, "Yo le añado un poquito más de cebolla.", 3),
    ],
  },
  15
);

// Receta 2: pública.

const ensaladaPasta = recipe(
  {
    name: "Ensalada de pasta",
    image: "http://localhost:3000/images/recipes/ensalada-pasta.jpg",
    description: "Ensalada fría de pasta con tomate, atún y huevo.",
    origin: "Internet",
    url: "https://www.ejemplo.com/ensalada-pasta",
    category: ensaladas._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 10,
    servings: 2,
    notes: "Servir fría.",
    visibility: "public",
    authorizedUsers: [],

    ingredients: [
      ingredient("Macarrones", 160, "g", "pasta_rice_legumes"),
      ingredient("Tomate cherry", 150, "g", "fruit_vegetables"),
      ingredient("Atún en conserva", 1, "unit", "canned_preserves"),
      ingredient("Huevo", 2, "unit", "dairy_eggs"),
      ingredient("Aceite de oliva", 15, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],

    steps: [
      step(1, "Cocer la pasta siguiendo las indicaciones del fabricante."),
      step(2, "Cocer los huevos y dejarlos enfriar."),
      step(3, "Cortar los tomates cherry por la mitad."),
      step(4, "Mezclar la pasta con el tomate y el atún."),
      step(5, "Añadir el huevo troceado y aliñar."),
    ],

    reviews: [
      review(ander, "Muy fácil y rápida para el verano.", 2),
    ],
  },
  12
);

// Receta 3: compartida con usuarios autorizados.
// Solo Aurora y Sofía pueden consultarla, además de los administradores.

const albondigas = recipe(
  {
    name: "Albóndigas en salsa",
    image: "https://unsplash.com/es/fotos/meta-bolas-con-fideos-servidas-en-bol-de-ceramica-blanca-AUAuEgUxg5Q",
    description: "Albóndigas caseras con una salsa de verduras.",
    origin: "Mi madre",
    url: "",
    category: carnes._id,
    difficulty: "medium",
    preparationTime: 25,
    cookingTime: 40,
    servings: 4,
    notes: "Están todavía más ricas de un día para otro.",
    visibility: "friends",
    authorizedUsers: [
      authorizedUser(aurora),
      authorizedUser(sofia),
    ],

    ingredients: [
      ingredient("Carne picada de ternera", 500, "g", "meat"),
      ingredient("Huevo", 1, "unit", "dairy_eggs"),
      ingredient("Pan rallado", 40, "g", "bakery"),
      ingredient("Cebolla", 2, "unit", "fruit_vegetables"),
      ingredient("Zanahoria", 2, "unit", "fruit_vegetables"),
      ingredient("Ajo", 2, "unit", "fruit_vegetables"),
      ingredient("Harina", 30, "g", "bakery"),
      ingredient("Aceite de oliva", 50, "ml", "oils_sauces"),
    ],

    steps: [
      step(1, "Mezclar la carne picada con el huevo y el pan rallado."),
      step(2, "Formar las albóndigas y pasarlas ligeramente por harina."),
      step(3, "Dorar las albóndigas en una sartén."),
      step(4, "Pochar la cebolla, la zanahoria y el ajo."),
      step(5, "Añadir agua y cocinar la salsa durante unos minutos."),
      step(6, "Incorporar las albóndigas y cocinar a fuego lento."),
    ],

    reviews: [
      review(aurora, "¡Las mejores albóndigas!", 4),
    ],
  },
  10
);

// Receta 4: privada.
// Solo los administradores pueden consultarla.

const merluza = recipe(
  {
    name: "Merluza en salsa verde",
    image: "https://unsplash.com/es/fotos/un-cuenco-blanco-lleno-de-comida-encima-de-una-mesa-de-madera-CVQcjon9ULs",
    description: "Merluza cocinada con ajo, perejil y una salsa ligera.",
    origin: "Curso de cocina",
    url: "",
    category: pescados._id,
    difficulty: "medium",
    preparationTime: 10,
    cookingTime: 20,
    servings: 2,
    notes: "No cocinar demasiado el pescado para que quede jugoso.",
    visibility: "private",
    authorizedUsers: [],

    ingredients: [
      ingredient("Merluza", 400, "g", "fish_seafood"),
      ingredient("Ajo", 2, "unit", "fruit_vegetables"),
      ingredient("Perejil", 1, "pinch", "fruit_vegetables"),
      ingredient("Harina", 10, "g", "bakery"),
      ingredient("Caldo de pescado", 200, "ml", "canned_preserves"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
    ],

    steps: [
      step(1, "Picar el ajo y el perejil."),
      step(2, "Dorar el ajo en una cazuela con aceite."),
      step(3, "Añadir la harina y remover."),
      step(4, "Incorporar el caldo y el perejil."),
      step(5, "Añadir la merluza y cocinar hasta que esté hecha."),
    ],

    reviews: [],
  },
  8
);

// Receta 5: pública.

const espaguetis = recipe(
  {
    name: "Espaguetis a la carbonara",
    image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=1200&q=85",
    description: "Pasta con huevo, queso y panceta.",
    origin: "Internet",
    url: "https://www.ejemplo.com/carbonara",
    category: pasta._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 15,
    servings: 2,
    notes: "Esta versión utiliza huevo y queso, sin nata.",
    visibility: "friends",
    authorizedUsers: [
      authorizedUser(ander),
    ],

    ingredients: [
      ingredient("Espaguetis", 200, "g", "pasta_rice_legumes"),
      ingredient("Huevo", 2, "unit", "dairy_eggs"),
      ingredient("Queso parmesano", 50, "g", "dairy_eggs"),
      ingredient("Panceta", 100, "g", "meat"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],

    steps: [
      step(1, "Cocer los espaguetis en agua con sal."),
      step(2, "Dorar la panceta en una sartén."),
      step(3, "Batir los huevos con el queso rallado."),
      step(4, "Mezclar la pasta escurrida con la panceta."),
      step(5, "Retirar del fuego y añadir la mezcla de huevo y queso."),
      step(6, "Remover hasta conseguir una salsa cremosa."),
    ],

    reviews: [],
  },
  6
);

// Receta 6: pública.

const tartaManzana = recipe(
  {
    name: "Tarta de manzana",
    image: "https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&w=1200&q=85",
    description: "Tarta casera de manzana con una base crujiente.",
    origin: "Prima Cruci",
    url: "",
    category: postres._id,
    difficulty: "medium",
    preparationTime: 20,
    cookingTime: 40,
    servings: 8,
    notes: "Dejar enfriar antes de servir.",
    visibility: "friends",
    authorizedUsers: [
      authorizedUser(aurora),
    ],

    ingredients: [
      ingredient("Manzana", 3, "unit", "fruit_vegetables"),
      ingredient("Harina", 200, "g", "bakery"),
      ingredient("Azúcar", 120, "g", "other"),
      ingredient("Huevo", 2, "unit", "dairy_eggs"),
      ingredient("Leche", 200, "ml", "dairy_eggs"),
      ingredient("Mantequilla", 80, "g", "dairy_eggs"),
      ingredient("Levadura", 8, "g", "other"),
    ],

    steps: [
      step(1, "Precalentar el horno a 180 grados."),
      step(2, "Mezclar la harina, el azúcar y la levadura."),
      step(3, "Añadir los huevos, la leche y la mantequilla."),
      step(4, "Pelar y cortar las manzanas."),
      step(5, "Colocar la mezcla en un molde y repartir la manzana."),
      step(6, "Hornear durante unos 40 minutos."),
      step(7, "Dejar enfriar antes de desmoldar."),
    ],

    reviews: [
      review(aurora, "La hice el fin de semana y salió estupenda.", 1),
    ],
  },
  4
);

// Receta 7: pública.
const gazpacho = recipe(
  {
    name: "Gazpacho andaluz",
    image: "http://localhost:3000/images/recipes/gazpacho-andaluz.jpeg",
    description: "Sopa fría de tomate y verduras, refrescante y fácil de preparar.",
    origin: "Andalucía",
    url: "",
    category: entrantes._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 0,
    servings: 4,
    notes: "Dejar enfriar en la nevera antes de servir.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Tomate maduro", 800, "g", "fruit_vegetables"),
      ingredient("Pepino", 1, "unit", "fruit_vegetables"),
      ingredient("Pimiento verde", 1, "unit", "fruit_vegetables"),
      ingredient("Ajo", 1, "unit", "fruit_vegetables"),
      ingredient("Pan", 50, "g", "bakery", true),
      ingredient("Aceite de oliva", 50, "ml", "oils_sauces"),
      ingredient("Vinagre", 15, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Lavar y trocear los tomates, el pepino y el pimiento."),
      step(2, "Pelar el ajo y colocar todas las verduras en una batidora."),
      step(3, "Añadir el pan, el aceite, el vinagre y la sal."),
      step(4, "Triturar hasta obtener una crema fina."),
      step(5, "Ajustar de sal y refrigerar antes de servir."),
    ],
    reviews: [],
  },
  3
);

// Receta 8: pública.
const hummus = recipe(
  {
    name: "Hummus de garbanzos",
    image: "http://localhost:3000/images/recipes/hummus-garbanzos.jpeg",
    description: "Crema suave de garbanzos con tahini, limón y aceite de oliva.",
    origin: "Oriente Medio",
    url: "",
    category: entrantes._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 0,
    servings: 4,
    notes: "Servir con pan de pita o bastones de verduras.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Garbanzos cocidos", 400, "g", "pasta_rice_legumes"),
      ingredient("Tahini", 30, "g", "oils_sauces"),
      ingredient("Limón", 1, "unit", "fruit_vegetables"),
      ingredient("Ajo", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 30, "ml", "oils_sauces"),
      ingredient("Comino", 1, "pinch", "spices_condiments"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Escurrir y enjuagar los garbanzos."),
      step(2, "Poner los garbanzos en el vaso de la batidora."),
      step(3, "Añadir el tahini, el zumo de limón, el ajo, el comino y la sal."),
      step(4, "Triturar mientras se incorpora el aceite poco a poco."),
      step(5, "Servir con un chorrito de aceite de oliva."),
    ],
    reviews: [],
  },
  5
);

// Receta 9: pública.
const ensaladaCaprese = recipe(
  {
    name: "Ensalada caprese",
    image: "http://localhost:3000/images/recipes/ensalada-caprese.jpeg",
    description: "Ensalada italiana de tomate, mozzarella fresca y albahaca.",
    origin: "Italia",
    url: "",
    category: ensaladas._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 0,
    servings: 2,
    notes: "Utilizar tomates maduros y mozzarella bien escurrida.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Tomate", 2, "unit", "fruit_vegetables"),
      ingredient("Mozzarella fresca", 200, "g", "dairy_eggs"),
      ingredient("Albahaca fresca", 10, "g", "fruit_vegetables"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Lavar los tomates y cortarlos en rodajas."),
      step(2, "Escurrir la mozzarella y cortarla en rodajas."),
      step(3, "Alternar las rodajas de tomate y mozzarella en un plato."),
      step(4, "Repartir las hojas de albahaca por encima."),
      step(5, "Aliñar con aceite, sal y pimienta."),
    ],
    reviews: [],
  },
  7
);

// Receta 10: pública.
const polloHorno = recipe(
  {
    name: "Pollo al horno con limón",
    image: "http://localhost:3000/images/recipes/pollo-al-horno-con-limon.jpg",
    description: "Pollo asado con limón, ajo y hierbas aromáticas.",
    origin: "Cocina mediterránea",
    url: "",
    category: carnes._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 60,
    servings: 4,
    notes: "Regar el pollo con sus jugos durante el horneado.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Pollo troceado", 1, "kg", "meat"),
      ingredient("Limón", 2, "unit", "fruit_vegetables"),
      ingredient("Ajo", 4, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 30, "ml", "oils_sauces"),
      ingredient("Romero", 1, "pinch", "spices_condiments"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Precalentar el horno a 200 grados."),
      step(2, "Colocar el pollo en una fuente y salpimentar."),
      step(3, "Añadir el zumo de un limón, el otro limón en rodajas y los ajos."),
      step(4, "Regar con aceite de oliva y añadir el romero."),
      step(5, "Hornear durante unos 60 minutos, regando de vez en cuando con sus jugos."),
      step(6, "Comprobar que el pollo está bien hecho antes de servir."),
    ],
    reviews: [],
  },
  9
);

// Receta 11: pública.
const salmonHorno = recipe(
  {
    name: "Salmón al horno",
    image: "http://localhost:3000/images/recipes/salmon-horno-limon.jpg",
    description: "Lomos de salmón al horno con limón y hierbas.",
    origin: "Cocina mediterránea",
    url: "",
    category: pescados._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 15,
    servings: 2,
    notes: "Evitar cocinarlo en exceso para que conserve su jugosidad.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Lomos de salmón", 2, "unit", "fish_seafood"),
      ingredient("Limón", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 15, "ml", "oils_sauces"),
      ingredient("Eneldo", 1, "pinch", "spices_condiments"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Precalentar el horno a 180 grados."),
      step(2, "Colocar los lomos de salmón en una fuente."),
      step(3, "Añadir sal, pimienta, eneldo y un chorrito de aceite."),
      step(4, "Colocar unas rodajas de limón sobre el pescado."),
      step(5, "Hornear entre 12 y 15 minutos, según el grosor."),
    ],
    reviews: [],
  },
  11
);

// Receta 12: pública.
const bacalaoTomate = recipe(
  {
    name: "Bacalao con tomate",
    image: "http://localhost:3000/images/recipes/bacalao-con-tomate.jpg",
    description: "Bacalao acompañado de una salsa casera de tomate y cebolla.",
    origin: "Cocina tradicional",
    url: "",
    category: pescados._id,
    difficulty: "medium",
    preparationTime: 15,
    cookingTime: 25,
    servings: 4,
    notes: "Si el bacalao es salado, desalarlo previamente.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Bacalao", 600, "g", "fish_seafood"),
      ingredient("Tomate triturado", 400, "g", "canned_preserves"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Ajo", 2, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 30, "ml", "oils_sauces"),
      ingredient("Azúcar", 1, "pinch", "other"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Picar la cebolla y el ajo."),
      step(2, "Pochar la cebolla y el ajo en una cazuela con aceite."),
      step(3, "Añadir el tomate triturado y una pizca de azúcar."),
      step(4, "Cocinar la salsa a fuego medio durante 15 minutos."),
      step(5, "Incorporar el bacalao y cocinar suavemente hasta que esté hecho."),
    ],
    reviews: [],
  },
  13
);

// Receta 13: pública.
const lasanaCarne = recipe(
  {
    name: "Lasaña de carne",
    image: "http://localhost:3000/images/recipes/lasaña-carne.jpeg",
    description: "Lasaña casera de carne picada con tomate y bechamel.",
    origin: "Italia",
    url: "",
    category: pasta._id,
    difficulty: "medium",
    preparationTime: 30,
    cookingTime: 35,
    servings: 6,
    notes: "Dejar reposar unos minutos antes de cortar las porciones.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Placas de lasaña", 12, "unit", "pasta_rice_legumes"),
      ingredient("Carne picada", 500, "g", "meat"),
      ingredient("Tomate triturado", 400, "g", "canned_preserves"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Leche", 500, "ml", "dairy_eggs"),
      ingredient("Harina", 40, "g", "bakery"),
      ingredient("Mantequilla", 40, "g", "dairy_eggs"),
      ingredient("Queso rallado", 100, "g", "dairy_eggs"),
    ],
    steps: [
      step(1, "Precalentar el horno a 180 grados."),
      step(2, "Picar la cebolla y pocharla en una sartén."),
      step(3, "Añadir la carne picada y cocinar hasta que se dore."),
      step(4, "Incorporar el tomate y cocinar durante 15 minutos."),
      step(5, "Preparar la bechamel calentando la mantequilla, añadiendo la harina y después la leche poco a poco."),
      step(6, "Montar capas de pasta, carne y bechamel en una fuente."),
      step(7, "Cubrir con bechamel y queso rallado."),
      step(8, "Hornear durante unos 35 minutos."),
    ],
    reviews: [],
  },
  14
);

// Receta 14: pública.
const pastaPesto = recipe(
  {
    name: "Pasta al pesto",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=85",
    description: "Pasta con salsa de albahaca, parmesano, piñones y aceite de oliva.",
    origin: "Italia",
    url: "",
    category: pasta._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 12,
    servings: 2,
    notes: "Reservar un poco del agua de cocción para aligerar la salsa.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Pasta", 200, "g", "pasta_rice_legumes"),
      ingredient("Albahaca fresca", 30, "g", "fruit_vegetables"),
      ingredient("Queso parmesano", 40, "g", "dairy_eggs"),
      ingredient("Piñones", 20, "g", "other"),
      ingredient("Ajo", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 50, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Cocer la pasta en abundante agua con sal."),
      step(2, "Triturar la albahaca con los piñones, el ajo y el parmesano."),
      step(3, "Añadir el aceite poco a poco hasta obtener una salsa homogénea."),
      step(4, "Escurrir la pasta y reservar un poco del agua de cocción."),
      step(5, "Mezclar la pasta con el pesto y añadir agua si fuera necesario."),
    ],
    reviews: [],
  },
  16
);

// Receta 15: pública.
const brownieChocolate = recipe(
  {
    name: "Brownie de chocolate",
    image: "http://localhost:3000/images/recipes/brownie-de-chocolate.webp",
    description: "Bizcocho denso de chocolate con el interior tierno y húmedo.",
    origin: "Estados Unidos",
    url: "",
    category: postres._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 25,
    servings: 8,
    notes: "Se puede acompañar con una bola de helado de vainilla.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Chocolate negro", 200, "g", "other"),
      ingredient("Mantequilla", 150, "g", "dairy_eggs"),
      ingredient("Azúcar", 150, "g", "other"),
      ingredient("Huevo", 3, "unit", "dairy_eggs"),
      ingredient("Harina", 100, "g", "bakery"),
      ingredient("Nueces", 60, "g", "other", true),
    ],
    steps: [
      step(1, "Precalentar el horno a 180 grados."),
      step(2, "Fundir el chocolate junto con la mantequilla."),
      step(3, "Batir los huevos con el azúcar."),
      step(4, "Incorporar el chocolate fundido y mezclar."),
      step(5, "Añadir la harina tamizada y las nueces troceadas."),
      step(6, "Verter en un molde y hornear durante unos 25 minutos."),
      step(7, "Dejar enfriar antes de cortar."),
    ],
    reviews: [],
  },
  18
);

// Receta 16: pública.
const flanHuevo = recipe(
  {
    name: "Flan de huevo casero",
    image: "http://localhost:3000/images/recipes/flan-de-huevo.jpg",
    description: "Flan tradicional de huevo con caramelo casero.",
    origin: "Receta tradicional",
    url: "",
    category: postres._id,
    difficulty: "medium",
    preparationTime: 15,
    cookingTime: 45,
    servings: 6,
    notes: "Dejar enfriar completamente y refrigerar antes de desmoldar.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Leche", 500, "ml", "dairy_eggs"),
      ingredient("Huevo", 4, "unit", "dairy_eggs"),
      ingredient("Azúcar", 120, "g", "other"),
      ingredient("Azúcar para el caramelo", 60, "g", "other"),
      ingredient("Agua", 20, "ml", "other"),
    ],
    steps: [
      step(1, "Preparar el caramelo calentando el azúcar con el agua hasta que tome un color dorado."),
      step(2, "Repartir el caramelo en el fondo de las flaneras."),
      step(3, "Batir los huevos con el azúcar sin incorporar demasiado aire."),
      step(4, "Añadir la leche y mezclar."),
      step(5, "Verter la mezcla en las flaneras."),
      step(6, "Cocinar al baño maría en el horno a 160 grados durante unos 45 minutos."),
      step(7, "Dejar enfriar y refrigerar antes de desmoldar."),
    ],
    reviews: [],
  },
  20
);

// Receta 17: pública.
const cremaCalabaza = recipe(
  {
    name: "Crema de calabaza",
    image: "https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&w=1200&q=85",
    description: "Crema suave de calabaza con cebolla y un toque aromático.",
    origin: "Receta de casa",
    url: "",
    category: entrantes._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 25,
    servings: 4,
    notes: "Se puede servir con un chorrito de aceite de oliva o semillas.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Calabaza", 700, "g", "fruit_vegetables"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Patata", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 25, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Pelar y trocear la calabaza, la cebolla y la patata."),
      step(2, "Rehogar la cebolla en una olla con aceite de oliva durante 5 minutos."),
      step(3, "Añadir la calabaza, la patata, sal y pimienta, y cubrir con agua."),
      step(4, "Cocer durante unos 20 minutos hasta que las verduras estén tiernas."),
      step(5, "Triturar hasta obtener una crema fina y servir caliente."),
    ],
    reviews: [],
  },
  21
);

// Receta 18: pública.
const bruschettasTomate = recipe(
  {
    name: "Bruschettas de tomate y albahaca",
    image: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=1200&q=85",
    description: "Tostadas crujientes con tomate natural aliñado, ajo y albahaca.",
    origin: "Italia",
    url: "",
    category: entrantes._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 5,
    servings: 4,
    notes: "Tostar el pan justo antes de servir para que mantenga su textura.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Pan rústico", 4, "unit", "bakery"),
      ingredient("Tomate maduro", 3, "unit", "fruit_vegetables"),
      ingredient("Ajo", 1, "unit", "fruit_vegetables"),
      ingredient("Albahaca fresca", 8, "g", "fruit_vegetables"),
      ingredient("Aceite de oliva", 25, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Picar el tomate en dados pequeños y escurrir el exceso de líquido."),
      step(2, "Mezclar el tomate con aceite de oliva, sal y albahaca picada."),
      step(3, "Tostar las rebanadas de pan y frotarlas suavemente con el diente de ajo."),
      step(4, "Repartir la mezcla de tomate sobre el pan tostado y servir al momento."),
    ],
    reviews: [],
  },
  22
);

// Receta 19: pública.
const ensaladaGarbanzos = recipe(
  {
    name: "Ensalada de garbanzos y pepino",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=85",
    description: "Ensalada fresca y completa con garbanzos, pepino, tomate y limón.",
    origin: "Cocina mediterránea",
    url: "",
    category: ensaladas._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 0,
    servings: 2,
    notes: "Ideal para llevar en táper.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Garbanzos cocidos", 300, "g", "pasta_rice_legumes"),
      ingredient("Pepino", 1, "unit", "fruit_vegetables"),
      ingredient("Tomate cherry", 150, "g", "fruit_vegetables"),
      ingredient("Limón", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Enjuagar y escurrir bien los garbanzos cocidos."),
      step(2, "Cortar el pepino en dados y los tomates cherry por la mitad."),
      step(3, "Mezclar todos los ingredientes en un bol."),
      step(4, "Aliñar con zumo de limón, aceite de oliva y sal antes de servir."),
    ],
    reviews: [],
  },
  23
);

// Receta 20: pública.
const ensaladaCesarPollo = recipe(
  {
    name: "Ensalada de pollo y picatostes",
    image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=1200&q=85",
    description: "Lechuga crujiente con pollo a la plancha, queso rallado y pan tostado.",
    origin: "Receta adaptada",
    url: "",
    category: ensaladas._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 12,
    servings: 2,
    notes: "Añadir los picatostes al final para que no se ablanden.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Pechuga de pollo", 250, "g", "meat"),
      ingredient("Lechuga", 1, "unit", "fruit_vegetables"),
      ingredient("Pan", 50, "g", "bakery"),
      ingredient("Queso parmesano", 30, "g", "dairy_eggs"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Cortar el pollo en tiras, salpimentar y dorar en una sartén con un poco de aceite."),
      step(2, "Cortar el pan en dados y tostarlo en sartén u horno."),
      step(3, "Lavar y trocear la lechuga y colocarla en una fuente."),
      step(4, "Incorporar el pollo, los picatostes y el queso rallado, y aliñar al gusto."),
    ],
    reviews: [],
  },
  24
);

// Receta 21: pública.
const estofadoTernera = recipe(
  {
    name: "Estofado de ternera con verduras",
    image: "https://images.unsplash.com/photo-1534939561126-855b8675edd7?auto=format&fit=crop&w=1200&q=85",
    description: "Guiso tierno de ternera cocinado lentamente con zanahoria y patata.",
    origin: "Cocina tradicional",
    url: "",
    category: carnes._id,
    difficulty: "medium",
    preparationTime: 20,
    cookingTime: 60,
    servings: 4,
    notes: "Cocinar a fuego lento para que la carne quede muy tierna.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Ternera para guisar", 600, "g", "meat"),
      ingredient("Patata", 3, "unit", "fruit_vegetables"),
      ingredient("Zanahoria", 2, "unit", "fruit_vegetables"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 30, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Salpimentar la carne y dorarla en una olla con aceite de oliva; reservar."),
      step(2, "Picar la cebolla y la zanahoria y pocharlas en la misma olla."),
      step(3, "Volver a añadir la carne, cubrir con agua y cocer a fuego suave unos 45 minutos."),
      step(4, "Incorporar las patatas chascadas y cocinar 15 minutos más hasta que estén tiernas."),
    ],
    reviews: [],
  },
  25
);

// Receta 22: pública.
const fajitasPollo = recipe(
  {
    name: "Fajitas de pollo y pimientos",
    image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=85",
    description: "Tiras de pollo salteadas con pimientos y cebolla para rellenar tortillas.",
    origin: "Inspiración mexicana",
    url: "",
    category: carnes._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 15,
    servings: 3,
    notes: "Calentar bien las tortillas antes de montarlas.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Pechuga de pollo", 400, "g", "meat"),
      ingredient("Pimiento rojo", 1, "unit", "fruit_vegetables"),
      ingredient("Pimiento verde", 1, "unit", "fruit_vegetables"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Tortillas de trigo", 6, "unit", "bakery"),
      ingredient("Aceite de oliva", 25, "ml", "oils_sauces"),
      ingredient("Comino", 1, "pinch", "spices_condiments"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Cortar el pollo, los pimientos y la cebolla en tiras."),
      step(2, "Saltear las verduras en una sartén con aceite de oliva durante 6 minutos."),
      step(3, "Añadir el pollo, la sal y el comino y cocinar hasta que esté bien hecho."),
      step(4, "Calentar las tortillas y rellenarlas con el salteado."),
    ],
    reviews: [],
  },
  26
);

// Receta 23: pública.
const lubinaHorno = recipe(
  {
    name: "Lubina al horno con patatas",
    image: "http://localhost:3000/images/recipes/lubina-horno.jpeg",
    description: "Lubina asada acompañada de rodajas finas de patata y cebolla.",
    origin: "Cocina mediterránea",
    url: "",
    category: pescados._id,
    difficulty: "medium",
    preparationTime: 20,
    cookingTime: 35,
    servings: 2,
    notes: "Cortar las patatas finas para que se hagan al mismo tiempo que el pescado.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Lubina", 2, "unit", "fish_seafood"),
      ingredient("Patata", 2, "unit", "fruit_vegetables"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Limón", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 30, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Precalentar el horno a 190 grados."),
      step(2, "Cortar la patata y la cebolla en rodajas finas y colocarlas en la base de una fuente con aceite y sal."),
      step(3, "Hornear la base unos 15 minutos."),
      step(4, "Colocar encima las lubinas saladas con unas rodajas de limón y hornear unos 15-20 minutos más."),
    ],
    reviews: [],
  },
  27
);

// Receta 24: pública.
const pastaAtunTomate = recipe(
  {
    name: "Pasta con tomate y atún",
    image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=1200&q=85",
    description: "Receta rápida y casera de pasta con salsa de tomate y atún.",
    origin: "Receta de casa",
    url: "",
    category: pasta._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 15,
    servings: 3,
    notes: "Añadir orégano seco para realzar el sabor de la salsa.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Pasta", 250, "g", "pasta_rice_legumes"),
      ingredient("Tomate triturado", 350, "g", "canned_preserves"),
      ingredient("Atún en conserva", 2, "unit", "canned_preserves"),
      ingredient("Ajo", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Cocer la pasta en agua con sal siguiendo las indicaciones del envase."),
      step(2, "Dorar ligeramente el ajo picado en una sartén con aceite de oliva."),
      step(3, "Añadir el tomate triturado y la sal y cocinar a fuego medio unos 10 minutos."),
      step(4, "Incorporar el atún escurrido y mezclar con la pasta escurrida antes de servir."),
    ],
    reviews: [],
  },
  28
);

// Receta 25: pública.
const tallarinesVerduras = recipe(
  {
    name: "Tallarines salteados con verduras",
    image: "http://localhost:3000/images/recipes/tallarines-con-verduras.jpeg",
    description: "Tallarines tiernos salteados con calabacín, zanahoria y pimiento.",
    origin: "Cocina diaria",
    url: "",
    category: pasta._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 12,
    servings: 2,
    notes: "No sobrecocinar las verduras para que mantengan un punto crujiente.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Tallarines", 200, "g", "pasta_rice_legumes"),
      ingredient("Calabacín", 1, "unit", "fruit_vegetables"),
      ingredient("Zanahoria", 1, "unit", "fruit_vegetables"),
      ingredient("Pimiento rojo", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 25, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Cocer los tallarines en agua con sal hasta que estén al dente y escurrir."),
      step(2, "Cortar el calabacín, la zanahoria y el pimiento en tiras finas."),
      step(3, "Saltear las verduras en una sartén con aceite de oliva a fuego medio-alto durante 6-8 minutos."),
      step(4, "Añadir los tallarines, salpimentar y saltear un par de minutos más."),
    ],
    reviews: [],
  },
  29
);

// Receta 26: pública.
const bizcochoYogur = recipe(
  {
    name: "Bizcocho casero de yogur",
    image: "http://localhost:3000/images/recipes/bizcoccho-casero-yogurt.webp",
    description: "Bizcocho esponjoso tradicional preparado con yogur natural.",
    origin: "Receta tradicional",
    url: "",
    category: postres._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 35,
    servings: 8,
    notes: "Comprobar la cocción pinchando el centro con un palillo antes de sacar del horno.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Yogur natural", 1, "unit", "dairy_eggs"),
      ingredient("Huevo", 3, "unit", "dairy_eggs"),
      ingredient("Harina", 240, "g", "bakery"),
      ingredient("Azúcar", 160, "g", "other"),
      ingredient("Aceite de oliva", 80, "ml", "oils_sauces"),
      ingredient("Levadura", 10, "g", "other"),
    ],
    steps: [
      step(1, "Precalentar el horno a 180 grados y engrasar un molde."),
      step(2, "Batir los huevos con el azúcar y añadir el yogur y el aceite de oliva."),
      step(3, "Incorporar la harina tamizada junto con la levadura hasta obtener una masa homogénea."),
      step(4, "Verter la masa en el molde y hornear durante unos 35 minutos."),
      step(5, "Dejar enfriar antes de desmoldar."),
    ],
    reviews: [],
  },
  30
);

// Receta 27: pública.
const pistoManchego = recipe(
  {
    name: "Pisto manchego con huevo",
    image: "http://localhost:3000/images/recipes/pisto-manchego-con-huevo.jpg",
    description: "Salteado tradicional de verduras de huerta con tomate y huevo cuajado.",
    origin: "Castilla-La Mancha",
    url: "",
    category: entrantes._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 30,
    servings: 4,
    notes: "Cocinar las verduras a fuego suave para que queden bien melosas.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Calabacín", 1, "unit", "fruit_vegetables"),
      ingredient("Pimiento rojo", 1, "unit", "fruit_vegetables"),
      ingredient("Pimiento verde", 1, "unit", "fruit_vegetables"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Tomate triturado", 400, "g", "canned_preserves"),
      ingredient("Huevo", 4, "unit", "dairy_eggs"),
      ingredient("Aceite de oliva", 40, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Lavar y picar en dados medianos la cebolla, los pimientos y el calabacín."),
      step(2, "Pochar la cebolla y los pimientos en una sartén amplia con aceite de oliva durante 10 minutos."),
      step(3, "Añadir el calabacín y cocinar otros 10 minutos."),
      step(4, "Incorporar el tomate triturado y la sal y cocinar a fuego lento 10 minutos más."),
      step(5, "Hacer cuatro huecos, cascar los huevos y tapar hasta que cuajen las claras."),
    ],
    reviews: [],
  },
  31
);

// Receta 28: pública.
const croquetasJamon = recipe(
  {
    name: "Croquetas caseras de jamón",
    image: "http://localhost:3000/images/recipes/croquetas_de_jamon.jpg",
    description: "Croquetas cremosas de jamón serrano con rebozado dorado y crujiente.",
    origin: "Receta tradicional",
    url: "",
    category: entrantes._id,
    difficulty: "hard",
    preparationTime: 35,
    cookingTime: 25,
    servings: 6,
    notes: "Dejar enfriar la masa varias horas en la nevera para darles forma fácilmente.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Jamón serrano picado", 150, "g", "meat"),
      ingredient("Leche", 750, "ml", "dairy_eggs"),
      ingredient("Mantequilla", 75, "g", "dairy_eggs"),
      ingredient("Harina", 75, "g", "bakery"),
      ingredient("Huevo", 2, "unit", "dairy_eggs"),
      ingredient("Pan rallado", 120, "g", "bakery"),
      ingredient("Aceite de oliva", 250, "ml", "oils_sauces"),
      ingredient("Nuez moscada", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Derretir la mantequilla en una cazuela y rehogar ligeramente el jamón picado."),
      step(2, "Añadir la harina y remover durante 2 minutos para cocinarla."),
      step(3, "Incorporar la leche templada poco a poco sin dejar de remover hasta obtener una bechamel espesa."),
      step(4, "Añadir una pizca de nuez moscada, pasar la masa a una fuente y dejar enfriar en la nevera."),
      step(5, "Formar las croquetas, pasarlas por huevo batido y pan rallado, y freírlas en aceite caliente."),
    ],
    reviews: [],
  },
  32
);

// Receta 29: pública.
const ensaladaLentejas = recipe(
  {
    name: "Ensalada de lentejas y aguacate",
    image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=85",
    description: "Ensalada nutritiva de lentejas cocidas con aguacate, tomate y cebolla morada.",
    origin: "Cocina actual",
    url: "",
    category: ensaladas._id,
    difficulty: "easy",
    preparationTime: 12,
    cookingTime: 0,
    servings: 2,
    notes: "Añadir el aguacate justo antes de servir para que mantenga su color.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Lentejas cocidas", 300, "g", "pasta_rice_legumes"),
      ingredient("Aguacate", 1, "unit", "fruit_vegetables"),
      ingredient("Tomate", 2, "unit", "fruit_vegetables"),
      ingredient("Cebolla morada", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
      ingredient("Vinagre", 10, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Enjuagar y escurrir bien las lentejas cocidas."),
      step(2, "Picar el tomate, la cebolla morada y el aguacate en dados pequeños."),
      step(3, "Mezclar todos los ingredientes en una ensaladera."),
      step(4, "Aliñar con aceite de oliva, vinagre y sal."),
    ],
    reviews: [],
  },
  33
);

// Receta 30: pública.
const ensaladaArroz = recipe(
  {
    name: "Ensalada fresca de arroz y maíz",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=85",
    description: "Ensalada fría de arroz largo con maíz dulce, pimiento y aceitunas.",
    origin: "Cocina veraniega",
    url: "",
    category: ensaladas._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 15,
    servings: 4,
    notes: "Enfriar el arroz bajo el grifo tras cocerlo para que quede suelto.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Arroz largo", 250, "g", "pasta_rice_legumes"),
      ingredient("Maíz dulce", 120, "g", "canned_preserves"),
      ingredient("Pimiento rojo", 1, "unit", "fruit_vegetables"),
      ingredient("Aceitunas verdes", 60, "g", "canned_preserves"),
      ingredient("Aceite de oliva", 25, "ml", "oils_sauces"),
      ingredient("Limón", 1, "unit", "fruit_vegetables"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Cocer el arroz en agua con sal, refrescar con agua fría y escurrir."),
      step(2, "Picar el pimiento rojo en dados pequeños y cortar las aceitunas en rodajas."),
      step(3, "Mezclar el arroz con el maíz escurrido, el pimiento y las aceitunas."),
      step(4, "Aliñar con aceite de oliva, zumo de limón y sal."),
    ],
    reviews: [],
  },
  34
);

// Receta 31: pública.
const pechugaPavoPlancha = recipe(
  {
    name: "Pechuga de pavo a las finas hierbas",
    image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1200&q=85",
    description: "Filetes jugosos de pavo a la plancha aromatizados con ajo y hierbas.",
    origin: "Cocina diaria",
    url: "",
    category: carnes._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 10,
    servings: 2,
    notes: "No cocinar en exceso para evitar que la pechuga quede seca.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Pechuga de pavo fileteada", 350, "g", "meat"),
      ingredient("Ajo", 1, "unit", "fruit_vegetables"),
      ingredient("Orégano", 1, "pinch", "spices_condiments"),
      ingredient("Tomillo", 1, "pinch", "spices_condiments"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Mezclar el aceite de oliva con el ajo muy picado, el orégano y el tomillo."),
      step(2, "Untar los filetes de pavo con la mezcla y salpimentar."),
      step(3, "Cocinar en una plancha bien caliente unos 3-4 minutos por cada lado."),
      step(4, "Servir recién hechos acompañados de verduras o ensalada."),
    ],
    reviews: [],
  },
  35
);

// Receta 32: pública.
const lomoCerdoMostaza = recipe(
  {
    name: "Lomo de cerdo en salsa de mostaza",
    image: "http://localhost:3000/images/recipes/lomo-cerdo-salsa-mostaza.jpg",
    description: "Medallones de lomo de cerdo tiernos con una salsa suave de mostaza y nata.",
    origin: "Cocina europea",
    url: "",
    category: carnes._id,
    difficulty: "medium",
    preparationTime: 10,
    cookingTime: 20,
    servings: 3,
    notes: "Acompañar con patatas asadas o arroz blanco.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Lomo de cerdo en medallones", 500, "g", "meat"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Mostaza suave", 30, "g", "oils_sauces"),
      ingredient("Nata para cocinar", 200, "ml", "dairy_eggs"),
      ingredient("Aceite de oliva", 20, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
      ingredient("Pimienta", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Salpimentar los medallones de lomo y dorarlos en una sartén con aceite; reservar."),
      step(2, "En la misma sartén, pochar la cebolla finamente picada durante 6 minutos."),
      step(3, "Añadir la mostaza y la nata, remover bien y cocinar a fuego suave 3 minutos."),
      step(4, "Devolver la carne a la sartén y cocinar 4-5 minutos más en la salsa."),
    ],
    reviews: [],
  },
  36
);

// Receta 33: pública.
const gambasAjillo = recipe(
  {
    name: "Gambas al ajillo",
    image: "http://localhost:3000/images/recipes/gambas-al-ajillo.jpg",
    description: "Gambas salteadas en aceite de oliva con láminas de ajo y un toque de guindilla.",
    origin: "Cocina española",
    url: "",
    category: pescados._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 5,
    servings: 2,
    notes: "Servir inmediatamente bien calientes con pan.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Gambas peladas", 300, "g", "fish_seafood"),
      ingredient("Ajo", 4, "unit", "fruit_vegetables"),
      ingredient("Guindilla seca", 1, "unit", "spices_condiments", true),
      ingredient("Aceite de oliva", 60, "ml", "oils_sauces"),
      ingredient("Perejil", 1, "pinch", "fruit_vegetables"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Laminar los dientes de ajo y secar bien las gambas."),
      step(2, "Calentar el aceite en una cazuela de barro o sartén con el ajo y la guindilla."),
      step(3, "Cuando el ajo empiece a tomar color, añadir las gambas y la sal."),
      step(4, "Saltear durante 2 minutos hasta que cambien de color, espolvorear perejil y servir."),
    ],
    reviews: [],
  },
  37
);

// Receta 34: pública.
const macarronesBolonesa = recipe(
  {
    name: "Macarrones a la boloñesa",
    image: "http://localhost:3000/images/recipes/macarrones-a-la-bolonesa.jpeg",
    description: "Macarrones con salsa tradicional de carne picada, tomate y verduras.",
    origin: "Italia",
    url: "",
    category: pasta._id,
    difficulty: "easy",
    preparationTime: 15,
    cookingTime: 30,
    servings: 4,
    notes: "Servir con queso rallado por encima.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Macarrones", 320, "g", "pasta_rice_legumes"),
      ingredient("Carne picada mixta", 350, "g", "meat"),
      ingredient("Tomate triturado", 400, "g", "canned_preserves"),
      ingredient("Cebolla", 1, "unit", "fruit_vegetables"),
      ingredient("Zanahoria", 1, "unit", "fruit_vegetables"),
      ingredient("Aceite de oliva", 25, "ml", "oils_sauces"),
      ingredient("Sal", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Picar muy fina la cebolla y la zanahoria y pocharlas en aceite de oliva."),
      step(2, "Añadir la carne picada, salar y cocinar hasta que pierda el color crudo."),
      step(3, "Incorporar el tomate triturado y cocinar a fuego suave unos 20 minutos."),
      step(4, "Cocer los macarrones en agua con sal, escurrir y mezclar con la salsa."),
    ],
    reviews: [],
  },
  38
);

// Receta 35: pública.
const arrozConLeche = recipe(
  {
    name: "Arroz con leche cremoso",
    image: "http://localhost:3000/images/recipes/arroz-con-leche.avif",
    description: "Postre tradicional cocido a fuego lento con leche, canela y piel de limón.",
    origin: "Receta tradicional",
    url: "",
    category: postres._id,
    difficulty: "medium",
    preparationTime: 10,
    cookingTime: 40,
    servings: 6,
    notes: "Remover con frecuencia para que quede bien cremoso y no se pegue.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Arroz redondo", 150, "g", "pasta_rice_legumes"),
      ingredient("Leche", 1000, "ml", "dairy_eggs"),
      ingredient("Azúcar", 100, "g", "other"),
      ingredient("Limón", 1, "unit", "fruit_vegetables"),
      ingredient("Rama de canela", 1, "unit", "spices_condiments"),
      ingredient("Canela molida", 1, "pinch", "spices_condiments"),
    ],
    steps: [
      step(1, "Calentar la leche en una cazuela con la rama de canela y la piel del limón sin parte blanca."),
      step(2, "Añadir el arroz y cocer a fuego muy suave durante 30-35 minutos removiendo a menudo."),
      step(3, "Incorporar el azúcar y cocinar 5 minutos más."),
      step(4, "Retirar la canela y la piel de limón, repartir en cuencos y espolvorear canela molida."),
    ],
    reviews: [],
  },
  39
);

// Receta 36: pública.
const natillasVainilla = recipe(
  {
    name: "Natillas caseras de vainilla",
    image: "http://localhost:3000/images/recipes/natillas-de-vainilla.jpg",
    description: "Crema dulce y suave de leche, yemas y vainilla servida con galleta.",
    origin: "Receta tradicional",
    url: "",
    category: postres._id,
    difficulty: "easy",
    preparationTime: 10,
    cookingTime: 15,
    servings: 4,
    notes: "No dejar que hierva la mezcla para evitar que se corte el huevo.",
    visibility: "public",
    authorizedUsers: [],
    ingredients: [
      ingredient("Leche", 500, "ml", "dairy_eggs"),
      ingredient("Yema de huevo", 4, "unit", "dairy_eggs"),
      ingredient("Azúcar", 80, "g", "other"),
      ingredient("Maicena", 15, "g", "bakery"),
      ingredient("Esencia de vainilla", 5, "ml", "spices_condiments"),
      ingredient("Galletas tipo María", 4, "unit", "bakery", true),
    ],
    steps: [
      step(1, "Reservar un poco de leche fría y calentar el resto con la vainilla."),
      step(2, "Batir las yemas con el azúcar, la maicena y la leche fría reservada."),
      step(3, "Verter la leche caliente poco a poco sobre las yemas sin dejar de remover."),
      step(4, "Volver a poner al fuego suave y remover hasta que espese sin llegar a hervir."),
      step(5, "Repartir en cuencos, enfriar y colocar una galleta encima antes de servir."),
    ],
    reviews: [],
  },
  40
);

db.recipes.insertMany([
  tortillaPatatas,
  ensaladaPasta,
  albondigas,
  merluza,
  espaguetis,
  tartaManzana,
  gazpacho,
  hummus,
  ensaladaCaprese,
  polloHorno,
  salmonHorno,
  bacalaoTomate,
  lasanaCarne,
  pastaPesto,
  brownieChocolate,
  flanHuevo,
  cremaCalabaza,
  bruschettasTomate,
  ensaladaGarbanzos,
  ensaladaCesarPollo,
  estofadoTernera,
  fajitasPollo,
  lubinaHorno,
  pastaAtunTomate,
  tallarinesVerduras,
  bizcochoYogur,
  pistoManchego,
  croquetasJamon,
  ensaladaLentejas,
  ensaladaArroz,
  pechugaPavoPlancha,
  lomoCerdoMostaza,
  gambasAjillo,
  macarronesBolonesa,
  arrozConLeche,
  natillasVainilla,
]);

// ─── Listas de la compra ─────────────────────────────────────────────────────

// Lista creada por un administrador.
//
// Se guardan las referencias a las recetas seleccionadas mediante objetos
// con su identificador y nombre.
//
// También se guardan los ingredientes y las cantidades calculadas.
// La lista es independiente de los cambios posteriores en las recetas.

const listaCompraRealizada = {
  _id: new ObjectId(),
  createdBy: {
    id: karla._id,
    username: karla.username,
  },
  name: "Compra para la tortilla de patatas",
  purchaseList: true,
  recipes: [
    {
      id: tortillaPatatas._id,
      name: tortillaPatatas.name,
    },
  ],
  items: [
    {
      name: "Patata",
      quantity: 600,
      unit: "g",
      section: "fruit_vegetables",
      observations: "",
      purchased: true,
    },
    {
      name: "Huevo",
      quantity: 6,
      unit: "unit",
      section: "dairy_eggs",
      observations: "",
      purchased: true,
    },
    {
      name: "Cebolla",
      quantity: 1,
      unit: "unit",
      section: "fruit_vegetables",
      observations: "Ingrediente opcional para la tortilla.",
      purchased: true,
    },
    {
      name: "Aceite de oliva",
      quantity: 200,
      unit: "ml",
      section: "oils_sauces",
      observations: "",
      purchased: true,
    },
    {
      name: "Sal",
      quantity: 1,
      unit: "pinch",
      section: "spices_condiments",
      observations: "",
      purchased: true,
    },
  ],
  createdAt: daysAgo(4),
  updatedAt: daysAgo(2),
  __v: 0,
};

const listaCompraPendiente = {
  _id: new ObjectId(),
  createdBy: {
    id: koldo._id,
    username: koldo.username,
  },
  name: "Compra para la ensalada de pasta",
  purchaseList: false,
  recipes: [
    {
      id: ensaladaPasta._id,
      name: ensaladaPasta.name,
    },
  ],
  items: [
    {
      name: "Macarrones",
      quantity: 160,
      unit: "g",
      section: "pasta_rice_legumes",
      observations: "",
      purchased: false,
    },
    {
      name: "Tomate cherry",
      quantity: 150,
      unit: "g",
      section: "fruit_vegetables",
      observations: "",
      purchased: false,
    },
    {
      name: "Atún en conserva",
      quantity: 1,
      unit: "unit",
      section: "canned_preserves",
      observations: "",
      purchased: false,
    },
    {
      name: "Huevo",
      quantity: 2,
      unit: "unit",
      section: "dairy_eggs",
      observations: "",
      purchased: false,
    },
    {
      name: "Aceite de oliva",
      quantity: 15,
      unit: "ml",
      section: "oils_sauces",
      observations: "",
      purchased: false,
    },
    {
      name: "Sal",
      quantity: 1,
      unit: "pinch",
      section: "spices_condiments",
      observations: "",
      purchased: false,
    },
  ],
  createdAt: daysAgo(1),
  updatedAt: daysAgo(1),
  __v: 0,
};

db.shoppingLists.insertMany([listaCompraRealizada, listaCompraPendiente]);

// ─── Índices ─────────────────────────────────────────────────────────────────

// Evitar usuarios duplicados.
db.users.createIndex({ email: 1 }, { unique: true });

// Evitar categorías duplicadas por nombre o slug.
db.categories.createIndex({ name: 1 }, { unique: true });
db.categories.createIndex({ slug: 1 }, { unique: true });

// Facilitar búsquedas y filtros de recetas.
db.recipes.createIndex({ category: 1 });
db.recipes.createIndex({ visibility: 1 });
db.recipes.createIndex({ name: 1 });

// Facilitar la consulta de listas por administrador.
db.shoppingLists.createIndex({ "createdBy.id": 1 });

// ─── Resultado ───────────────────────────────────────────────────────────────

print("✅ Recipia: datos iniciales cargados correctamente.");
print("   - 5 usuarios (2 administradores y 3 usuarios)");
print("   - 6 categorías");
print("   - 16 recetas");
print("   - 2 listas de la compra (1 realizada y 1 pendiente)");
print("   - Contraseña de todos los usuarios: Secreta-1");
