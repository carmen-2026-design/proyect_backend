
import mongoose from "mongoose";
import {
  createShoppingList,
  getShoppingLists,
  getShoppingListById,
  updateShoppingList,
  removeShoppingList,
  addShoppingListItem as addShoppingListItemRepository,
  updateShoppingListItem as updateShoppingListItemRepository,
  removeShoppingListItem as removeShoppingListItemRepository
} from "../repositories/shoppingList.repository.js";
import { getRecipeById } from "../repositories/recipe.repository.js";
import { HttpError } from "../utils/HttpError.js";

// --- Campos modificables de una lista
const editableFields = [
  "name",
  "purchaseList",
  "items",
];

// --- Filtrar los campos que se pueden modificar
const getEditableData = (data = {}) =>
  Object.fromEntries(
    Object.entries(data ?? {}).filter(([key]) =>
      editableFields.includes(key)
    )
  );

// --- Comprobar identificador
const validateId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(
      400,
      "El identificador de la lista no es válido"
    );
  }
};

// --- Conversiones de unidades
const unitConversions = {
  kg: { unit: "g", factor: 1000 },
  g: { unit: "g", factor: 1 },
  l: { unit: "ml", factor: 1000 },
  ml: { unit: "ml", factor: 1 },
};

// --- Normalizar una cantidad a su unidad base
const normalizeQuantity = (quantity, unit) => {
  const conversion = unitConversions[unit];

  if (!conversion) {
    return {
      quantity,
      unit,
    };
  }

  return {
    quantity: quantity * conversion.factor,
    unit: conversion.unit,
  };
};

// --- Convertir a una unidad cómoda
const formatQuantity = (quantity, unit) => {
  if (unit === "g" && quantity >= 1000) {
    return {
      quantity: quantity / 1000,
      unit: "kg",
    };
  }

  if (unit === "ml" && quantity >= 1000) {
    return {
      quantity: quantity / 1000,
      unit: "l",
    };
  }

  return {
    quantity,
    unit,
  };
};

// --- Calcular ingredientes y consolidarlos
const consolidateIngredients = (recipes) => {
  const consolidated = new Map();

  recipes.forEach(({ recipe, servings }) => {
    const originalServings = recipe.servings;
    const factor = servings / originalServings;

    recipe.ingredients.forEach((ingredient) => {
      const quantity = ingredient.quantity * factor;

      const normalized = normalizeQuantity(
        quantity,
        ingredient.unit
      );

      const nameKey = ingredient.name.trim().toLowerCase();

      const key = [
        nameKey,
        normalized.unit,
        ingredient.observations?.trim() ?? "",
      ].join("|");

      if (consolidated.has(key)) {
        consolidated.get(key).quantity += normalized.quantity;
      } else {
        consolidated.set(key, {
          name: ingredient.name.trim(),
          quantity: normalized.quantity,
          unit: normalized.unit,
          section: ingredient.section,
          observations: ingredient.observations ?? "",
          purchased: false,
        });
      }
    });
  });

  return Array.from(consolidated.values()).map((item) => {
    const formatted = formatQuantity(
      item.quantity,
      item.unit
    );

    return {
      ...item,
      quantity: formatted.quantity,
      unit: formatted.unit,
    };
  });
};

// --- Obtener recetas y adaptar sus cantidades
const prepareRecipes = async (recipesData) => {
  if (!Array.isArray(recipesData) || recipesData.length === 0) {
    throw new HttpError(
      400,
      "Debes seleccionar al menos una receta"
    );
  }

  const preparedRecipes = [];

  for (const recipeData of recipesData) {
    if (
      !recipeData ||
      !mongoose.isValidObjectId(recipeData.id)
    ) {
      throw new HttpError(
        400,
        "El identificador de una receta no es válido"
      );
    }

    const recipe = await getRecipeById(recipeData.id);

    if (!recipe) {
      throw new HttpError(
        404,
        "Una de las recetas seleccionadas no existe"
      );
    }

    const servings =
      recipeData.servings ?? recipe.servings;

    if (
      !Number.isFinite(servings) ||
      servings <= 0
    ) {
      throw new HttpError(
        400,
        "El número de comensales debe ser mayor que cero"
      );
    }

    if (!Number.isFinite(recipe.servings) || recipe.servings <= 0) {
      throw new HttpError(
        400,
        `La receta "${recipe.name}" tiene un número de comensales no válido`
      );
    }

    preparedRecipes.push({
      recipe,
      servings,
    });
  }

  return preparedRecipes;
};

//---------------- Listas de la compra

// --- Consultar todas las listas

const getAll = async (req, res, next) => {
  try {
    const filters = {};

    if (req.query.purchaseList !== undefined) {
      if (!["true", "false"].includes(req.query.purchaseList)) {
        throw new HttpError(
          400,
          "El parámetro purchaseList debe ser true o false"
        );
      }

      filters.purchaseList = req.query.purchaseList === "true";
    }

    const shoppingLists = await getShoppingLists(filters);

    return res.status(200).json(shoppingLists);
  } catch (error) {
    next(error);
  }
};


// --- Consultar una lista
const getById = async (req, res, next) => {
  try {
    const { id } = req.params;

    validateId(id);

    const shoppingList = await getShoppingListById(id);

    if (!shoppingList) {
      throw new HttpError(
        404,
        "Lista de la compra no encontrada"
      );
    }

    res.status(200).json(shoppingList);
  } catch (error) {
    next(error);
  }
};

// --- Crear una lista
const create = async (req, res, next) => {
  try {
    const { name, recipes } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      throw new HttpError(
        400,
        "El nombre de la lista es obligatorio"
      );
    }

    // Obtener las recetas y adaptar las cantidades
    const preparedRecipes = await prepareRecipes(recipes);

    // Guardar identificador y nombre de las recetas
    const shoppingRecipes = preparedRecipes.map(
      ({ recipe }) => ({
        id: recipe._id,
        name: recipe.name,
      })
    );

    // Consolidar los ingredientes
    const items = consolidateIngredients(preparedRecipes);

    // Preparar los datos de la lista
    const shoppingListData = {
      createdBy: {
        id: req.user._id,
        username: req.user.username,
      },
      name: name.trim(),
      recipes: shoppingRecipes,
      items,
      purchaseList: false,
    };

    const shoppingList = await createShoppingList(
      shoppingListData
    );

    res.status(201).json(shoppingList);
  } catch (error) {
    next(error);
  }
};

// --- Modificar una lista
const update = async (req, res, next) => {
  try {
    const { id } = req.params;

    validateId(id);

    const shoppingListData = getEditableData(req.body);

    if (Object.keys(shoppingListData).length === 0) {
      throw new HttpError(
        400,
        "No se han indicado campos para modificar"
      );
    }

    if (
      Object.hasOwn(shoppingListData, "name") &&
      (
        typeof shoppingListData.name !== "string" ||
        !shoppingListData.name.trim()
      )
    ) {
      throw new HttpError(
        400,
        "El nombre de la lista es obligatorio"
      );
    }

    if (
      Object.hasOwn(shoppingListData, "purchaseList") &&
      typeof shoppingListData.purchaseList !== "boolean"
    ) {
      throw new HttpError(
        400,
        "El estado de compra no es válido"
      );
    }

    if (Object.hasOwn(shoppingListData, "name")) {
      shoppingListData.name = shoppingListData.name.trim();
    }

    const shoppingList = await updateShoppingList(
      id,
      shoppingListData
    );

    if (!shoppingList) {
      throw new HttpError(
        404,
        "Lista de la compra no encontrada"
      );
    }

    res.status(200).json(shoppingList);
  } catch (error) {
    next(error);
  }
};

// --- Eliminar una lista
const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    validateId(id);

    const shoppingList = await removeShoppingList(id);

    if (!shoppingList) {
      throw new HttpError(
        404,
        "Lista de la compra no encontrada"
      );
    }

    res.status(200).json({
      message: "Lista de la compra eliminada correctamente",
    });
  } catch (error) {
    next(error);
  }
};


// ─── Campos modificables de un ingrediente
const editableItemFields = [
  "name",
  "quantity",
  "unit",
  "section",
  "observations",
  "purchased",
];

// Filtrar los campos que se pueden modificar
const getEditableItemData = (data = {}) =>
  Object.fromEntries(
    Object.entries(data ?? {}).filter(([key]) =>
      editableItemFields.includes(key)
    )
  );

// --- Añadir un ingrediente a la lista
const addShoppingListItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    validateId(id);

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new HttpError(400, "Los datos del ingrediente no son válidos");
    }

    const shoppingList = await addShoppingListItemRepository(
      id,
      req.body
    );

    if (!shoppingList) {
      throw new HttpError(
        404,
        "Lista de la compra no encontrada"
      );
    }

    return res.status(201).json(shoppingList);
  } catch (error) {
    next(error);
  }
};

// --- Modificar un ingrediente de la lista
const updateShoppingListItemController = async (req, res, next) => {
  try {
    const { id, itemId } = req.params;

    validateId(id);

    if (!mongoose.isValidObjectId(itemId)) {
      throw new HttpError(
        400,
        "El identificador del ingrediente no es válido"
      );
    }

    const itemData = getEditableItemData(req.body);

    if (Object.keys(itemData).length === 0) {
      throw new HttpError(
        400,
        "No se han indicado campos para modificar"
      );
    }

    const shoppingList = await updateShoppingListItemRepository(
      id,
      itemId,
      itemData
    );

    if (!shoppingList) {
      throw new HttpError(
        404,
        "Lista o ingrediente no encontrado"
      );
    }

    return res.status(200).json(shoppingList);
  } catch (error) {
    next(error);
  }
};

// --- Eliminar un ingrediente de la lista
const removeShoppingListItemController = async (req, res, next) => {
  try {
    const { id, itemId } = req.params;

    validateId(id);

    if (!mongoose.isValidObjectId(itemId)) {
      throw new HttpError(
        400,
        "El identificador del ingrediente no es válido"
      );
    }

    const shoppingList = await removeShoppingListItem(
      id,
      itemId
    );

    if (!shoppingList) {
      throw new HttpError(
        404,
        "Lista o ingrediente no encontrado"
      );
    }

    return res.status(200).json(shoppingList);
  } catch (error) {
    next(error);
  }
};


export default {
  getAll,
  getById,
  create,
  update,
  remove,
  addShoppingListItem,
  updateShoppingListItem: updateShoppingListItemController,
  removeShoppingListItem: removeShoppingListItemController,
};
