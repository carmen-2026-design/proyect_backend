import { env } from "./config/env.js"; // lo primero: carga y valida el .env (si falta algo, no arranca)
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import router from "./routes/router.js";
import connectDB from "./config/db.js";
// import { swaggerUi, swaggerSpec } from "./config/swagger.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

// Permite que el frontend (otro origen) llame a la API.
// credentials: true → acepta cookies; por eso el origen tiene que ser concreto, no "*"
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser()); // rellena req.cookies

app.use("/api", router);

// Expone backend/public/images bajo la ruta /images
app.use("/images", express.static(path.join(process.cwd(), "public/images")));

// Documentación interactiva de la API: http://localhost:3000/docs
// app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Siempre después de las rutas, y en este orden:
app.use(notFound); // ninguna ruta ha respondido → 404
app.use(errorHandler); // el último: recibe todos los errores

// Primero la base de datos; si falla, connectDB detiene la aplicación
await connectDB();

// Dentro del contenedor la API escucha en el 3000; APP_PORT es el puerto publicado en tu ordenador
app.listen(PORT, () => {
  console.log(`app en marcha: http://localhost:${env.APP_PORT}/api · documentación: http://localhost:${env.APP_PORT}/docs`);
});
