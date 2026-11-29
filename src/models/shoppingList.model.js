
import { Schema, model } from "mongoose";
import { INGREDIENT_SECTIONS } from "../config/constants.js";

// ─── Usuario creador de la lista
const createdBySchema = new Schema(
  {
    id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// ─── Recetas incluidas en la lista
const shoppingRecipeSchema = new Schema(
  {
    id: {
      type: Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// ─── Ingredientes de la lista
const shoppingItemSchema = new Schema({
  name: {
    type: String,
    required: [true, "El nombre del ingrediente es obligatorio"],
    trim: true,
  },
  quantity: {
    type: Number,
    required: [true, "La cantidad es obligatoria"],
    min: [Number.MIN_VALUE, "La cantidad debe ser mayor que cero"],
  },
  unit: {
    type: String,
    required: [true, "La unidad de medida es obligatoria"],
    enum: {
      values: ["g", "kg", "ml", "l", "unit", "tbsp", "tsp", "pinch"],
      message: "La unidad de medida no es válida",
    },
  },
  section: {
    type: String,
    enum: INGREDIENT_SECTIONS,
    default: "other",
  },
  observations: {
    type: String,
    trim: true,
    default: "",
  },
  purchased: {
    type: Boolean,
    default: false,
  },
});

// ─── Lista de la compra
const shoppingListSchema = new Schema(
  {
    createdBy: {
      type: createdBySchema,
      required: true,
    },
    name: {
      type: String,
      required: [true, "El nombre de la lista es obligatorio"],
      trim: true,
    },
    purchaseList: {
      type: Boolean,
      default: false,
    },
    recipes: {
      type: [shoppingRecipeSchema],
      default: [],
    },
    items: {
      type: [shoppingItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Se especifica el nombre para coincidir con la colección del seed.
export const ShoppingListModel = model(
  "ShoppingList",
  shoppingListSchema,
  "shoppingLists"
);
