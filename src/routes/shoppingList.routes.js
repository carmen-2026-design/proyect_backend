
import { Router } from "express";
import shoppingListController from "../controllers/shoppingList.controller.js";
import { isAuthenticated, isAdmin } from "../middlewares/auth.middleware.js";

// Documentación de estas rutas (Swagger): src/docs/shoppingList.yaml
const shoppingListRouter = Router();

// Lista de la compra (solo administradores)
shoppingListRouter.get("/",isAuthenticated,isAdmin,shoppingListController.getAll); // Consultar todas las listas
shoppingListRouter.get("/:id",isAuthenticated,isAdmin,shoppingListController.getById); // Consultar una lista

shoppingListRouter.post("/",isAuthenticated,isAdmin,shoppingListController.create); // Crear una lista
shoppingListRouter.patch("/:id",isAuthenticated,isAdmin,shoppingListController.update); // Modificar una lista
shoppingListRouter.delete("/:id",isAuthenticated,isAdmin,shoppingListController.remove); // Eliminar una lista

//Añadir/modificar/eliminar un ingrediente de forma manual a la lista de la compra
shoppingListRouter.post("/:id/item",isAuthenticated,isAdmin,shoppingListController.addShoppingListItem);    //Añadir un ingrediente
shoppingListRouter.patch("/:id/item/:itemId",isAuthenticated,isAdmin,shoppingListController.updateShoppingListItem); //Modificar un ingrediente
shoppingListRouter.delete("/:id/item/:itemId",isAuthenticated,isAdmin,shoppingListController.removeShoppingListItem); //Eliminar un ingrediente

export default shoppingListRouter;
