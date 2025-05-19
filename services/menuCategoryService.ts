// services/menuCategoryService.ts
// Service for managing menu categories using AsyncStorage
// All comments and code in English, following project standards

import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";
import { MenuItem } from "./menuService";

// Key for storing menu categories in AsyncStorage
const MENU_CATEGORIES_STORAGE_KEY = "menuCategories";

// Define the MenuCategory structure
export interface MenuCategory {
  id: string; // Unique identifier for the category
  name: string; // Name of the category
  items: MenuItem[]; // Items belonging to this category
}

// Helper to generate unique id (fallback for environments without crypto.getRandomValues)
function generateId() {
  try {
    return uuidv4();
  } catch (e) {
    return `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  }
}

// Helper to safely parse JSON
function safeParse(json: string | null): any[] {
  if (!json) return [];
  try {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return [];
    return arr;
  } catch (e) {
    console.error("Corrupted menuCategories data in AsyncStorage:", e);
    return [];
  }
}

// Helper to sanitize and validate a menu category
function sanitizeMenuCategory(cat: any): MenuCategory | null {
  if (!cat) return null;
  const id = typeof cat.id === "string" ? cat.id : generateId();
  const name = typeof cat.name === "string" ? cat.name : "";
  const items = Array.isArray(cat.items) ? cat.items : [];
  if (!id || !name) return null;
  return { id, name, items };
}

// Get all categories
export const getAllMenuCategories = async (): Promise<MenuCategory[]> => {
  try {
    const catsJson = await AsyncStorage.getItem(MENU_CATEGORIES_STORAGE_KEY);
    const arr = safeParse(catsJson);
    const sanitized = arr.map(sanitizeMenuCategory).filter(Boolean) as MenuCategory[];
    return sanitized;
  } catch (error) {
    console.error("Error getting all menu categories from AsyncStorage:", error);
    return [];
  }
};

// Add a new category
export const addMenuCategory = async (name: string): Promise<boolean> => {
  try {
    const cats = await getAllMenuCategories();
    const id = generateId();
    const newCat: MenuCategory = { id, name, items: [] };
    const updatedCats = [...cats, newCat];
    await AsyncStorage.setItem(MENU_CATEGORIES_STORAGE_KEY, JSON.stringify(updatedCats));
    console.log("Menu category added:", newCat);
    return true;
  } catch (error) {
    console.error("Error adding menu category to AsyncStorage:", error);
    return false;
  }
};

// Edit a category by id
export const updateMenuCategory = async (
  id: string,
  updatedData: Partial<Omit<MenuCategory, "id">>
): Promise<boolean> => {
  try {
    const cats = await getAllMenuCategories();
    const index = cats.findIndex((cat) => cat.id === id);
    if (index === -1) {
      console.warn(`Menu category with id "${id}" not found for update.`);
      return false;
    }
    const updated = { ...cats[index], ...updatedData };
    cats[index] = updated;
    await AsyncStorage.setItem(MENU_CATEGORIES_STORAGE_KEY, JSON.stringify(cats));
    console.log("Menu category updated:", updated);
    return true;
  } catch (error) {
    console.error("Error updating menu category in AsyncStorage:", error);
    return false;
  }
};

// Remove a category by id
export const removeMenuCategory = async (id: string): Promise<boolean> => {
  try {
    const cats = await getAllMenuCategories();
    const updatedCats = cats.filter((cat) => cat.id !== id);
    if (cats.length === updatedCats.length) {
      console.warn(`Menu category with id "${id}" not found for removal.`);
      return false;
    }
    await AsyncStorage.setItem(MENU_CATEGORIES_STORAGE_KEY, JSON.stringify(updatedCats));
    console.log("Menu category removed:", id);
    return true;
  } catch (error) {
    console.error("Error removing menu category from AsyncStorage:", error);
    return false;
  }
};

// Add item to a category
export const addItemToCategory = async (categoryId: string, item: MenuItem): Promise<boolean> => {
  try {
    const cats = await getAllMenuCategories();
    const index = cats.findIndex((cat) => cat.id === categoryId);
    if (index === -1) {
      console.warn(`Menu category with id "${categoryId}" not found for addItem.`);
      return false;
    }
    // Ensure no duplicate item id
    if (cats[index].items.some((i) => i.id === item.id)) {
      console.warn(`Item with id "${item.id}" already exists in category.`);
      return false;
    }
    cats[index].items.push(item);
    await AsyncStorage.setItem(MENU_CATEGORIES_STORAGE_KEY, JSON.stringify(cats));
    console.log(`Item added to category ${categoryId}:`, item);
    return true;
  } catch (error) {
    console.error("Error adding item to category in AsyncStorage:", error);
    return false;
  }
};

// Remove item from a category
export const removeItemFromCategory = async (categoryId: string, itemId: string): Promise<boolean> => {
  try {
    const cats = await getAllMenuCategories();
    const index = cats.findIndex((cat) => cat.id === categoryId);
    if (index === -1) {
      console.warn(`Menu category with id "${categoryId}" not found for removeItem.`);
      return false;
    }
    const updatedItems = cats[index].items.filter((i) => i.id !== itemId);
    cats[index].items = updatedItems;
    await AsyncStorage.setItem(MENU_CATEGORIES_STORAGE_KEY, JSON.stringify(cats));
    console.log(`Item removed from category ${categoryId}:`, itemId);
    return true;
  } catch (error) {
    console.error("Error removing item from category in AsyncStorage:", error);
    return false;
  }
}; 