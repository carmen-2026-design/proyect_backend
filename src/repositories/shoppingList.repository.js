
import { ShoppingListModel } from "../models/shoppingList.model.js";

// CRUD de listas de la compra

// Crear una lista
const createShoppingList = async (data) => {
  const shoppingList = new ShoppingListModel(data);
  return await shoppingList.save();
};

// Leer todas las listas
const getShoppingLists = async (filters = {}) => {
  return await ShoppingListModel.find(filters)
    .sort({ createdAt: -1 }); // más recientes primero
};

// Leer una lista
const getShoppingListById = async (id) => {
  return await ShoppingListModel.findById(id);
};

// Modificar una lista
const updateShoppingList = async (id, data) => {
  return await ShoppingListModel.findByIdAndUpdate(
    id,
    { $set: data },
    {
      new: true,
      runValidators: true,
    }
  );
};

// Eliminar una lista
const removeShoppingList = async (id) => {
  return await ShoppingListModel.findByIdAndDelete(id);
};

//Añadir un item de forma manual a la lista
const addShoppingListItem = async (id, item) => {
  return await ShoppingListModel.findByIdAndUpdate(
    id,
    { $push: { items: item } },
    {
      new: true,
      runValidators: true,
    }
  );
};

// Modificar un item de la lista
const updateShoppingListItem = async (id, itemId, data) => {
  const updateFields = {};

  Object.entries(data).forEach(([key, value]) => {
    updateFields[`items.$.${key}`] = value;
  });

  return await ShoppingListModel.findOneAndUpdate(
    { _id: id, "items._id": itemId },
    { $set: updateFields },
    {
      new: true,
      runValidators: true,
    }
  );
};

// Eliminar un item de la lista
const removeShoppingListItem = async (id, itemId) => {
  return await ShoppingListModel.findOneAndUpdate(
    {
      _id: id,
      "items._id": itemId,
    },
    {
      $pull: {
        items: { _id: itemId },
      },
    },
    {
      new: true,
    }
  );
};

export {
  createShoppingList,
  getShoppingLists,
  getShoppingListById,
  updateShoppingList,
  removeShoppingList,
  addShoppingListItem,
  updateShoppingListItem,
  removeShoppingListItem,
};
