// services/menuService.ts
// Service for managing menu items using AsyncStorage
// All comments and code in English, following project standards

import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";

// Key for storing menu items in AsyncStorage
const MENU_ITEMS_STORAGE_KEY = "menuItems";

// Define the MenuItem structure
export interface MenuItem {
  id: string; // Unique identifier for the menu item
  categoryId: string; // Category ID for the item
  name: string; // Name of the menu item
  price: number; // Price of the item
  active: boolean; // Whether the item is active
}

// Helper to safely parse JSON
function safeParse(json: string | null): any[] {
  if (!json) return [];
  try {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return [];
    return arr;
  } catch (e) {
    console.error("Corrupted menuItems data in AsyncStorage:", e);
    return [];
  }
}

// Helper to sanitize and validate a menu item
function sanitizeMenuItem(item: any): MenuItem | null {
  if (!item) return null;
  const id = typeof item.id === "string" ? item.id : uuidv4();
  const categoryId = typeof item.categoryId === "string" ? item.categoryId : "";
  const name = typeof item.name === "string" ? item.name : "";
  const price = typeof item.price === "number" ? item.price : Number(item.price);
  const active = typeof item.active === "boolean" ? item.active : Boolean(item.active);
  if (!id || !categoryId || !name || isNaN(price)) return null;
  return { id, categoryId, name, price, active };
}

/**
 * Retrieves all menu items from AsyncStorage.
 * @returns {Promise<MenuItem[]>} A promise that resolves to an array of menu items, or an empty array if none are found or an error occurs.
 */
export const getAllMenuItems = async (): Promise<MenuItem[]> => {
  try {
    const itemsJson = await AsyncStorage.getItem(MENU_ITEMS_STORAGE_KEY);
    const arr = safeParse(itemsJson);
    const sanitized = arr.map(sanitizeMenuItem).filter(Boolean) as MenuItem[];
    return sanitized;
  } catch (error) {
    console.error("Error getting all menu items from AsyncStorage:", error);
    return [];
  }
};

/**
 * Adds a new menu item to AsyncStorage.
 * @param {Partial<MenuItem>} newItem - The menu item to add.
 * @returns {Promise<boolean>} True if added successfully, false otherwise.
 */
export const addMenuItem = async (newItem: Partial<MenuItem>): Promise<boolean> => {
  try {
    const items = await getAllMenuItems();
    // Generate unique id if not provided
    const id = newItem.id && typeof newItem.id === "string" ? newItem.id : uuidv4();
    // Sanitize and validate
    const item: MenuItem | null = sanitizeMenuItem({ ...newItem, id });
    if (!item) {
      console.warn("Invalid menu item structure:", newItem);
      return false;
    }
    if (items.some((i) => i.id === item.id)) {
      console.warn(`Menu item with id "${item.id}" already exists.`);
      return false;
    }
    const updatedItems = [...items, item];
    await AsyncStorage.setItem(MENU_ITEMS_STORAGE_KEY, JSON.stringify(updatedItems));
    console.log("Menu item added:", item);
    return true;
  } catch (error) {
    console.error("Error adding menu item to AsyncStorage:", error);
    return false;
  }
};

/**
 * Updates an existing menu item in AsyncStorage.
 * @param {string} itemId - The ID of the item to update.
 * @param {Partial<MenuItem>} updatedData - The data to update.
 * @returns {Promise<boolean>} True if updated successfully, false otherwise.
 */
export const updateMenuItem = async (
  itemId: string,
  updatedData: Partial<MenuItem>
): Promise<boolean> => {
  try {
    const items = await getAllMenuItems();
    const index = items.findIndex((item) => item.id === itemId);
    if (index === -1) {
      console.warn(`Menu item with id "${itemId}" not found for update.`);
      return false;
    }
    // Merge and sanitize
    const updated = sanitizeMenuItem({ ...items[index], ...updatedData, id: itemId });
    if (!updated) {
      console.warn("Invalid updated menu item structure:", updatedData);
      return false;
    }
    items[index] = updated;
    await AsyncStorage.setItem(MENU_ITEMS_STORAGE_KEY, JSON.stringify(items));
    console.log("Menu item updated:", updated);
    return true;
  } catch (error) {
    console.error("Error updating menu item in AsyncStorage:", error);
    return false;
  }
};

/**
 * Removes a menu item from AsyncStorage by its ID.
 * @param {string} itemId - The ID of the item to remove.
 * @returns {Promise<boolean>} True if removed successfully, false otherwise.
 */
export const removeMenuItem = async (itemId: string): Promise<boolean> => {
  try {
    const items = await getAllMenuItems();
    const updatedItems = items.filter((item) => item.id !== itemId);
    if (items.length === updatedItems.length) {
      console.warn(`Menu item with id "${itemId}" not found for removal.`);
      return false;
    }
    await AsyncStorage.setItem(MENU_ITEMS_STORAGE_KEY, JSON.stringify(updatedItems));
    console.log("Menu item removed:", itemId);
    return true;
  } catch (error) {
    console.error("Error removing menu item from AsyncStorage:", error);
    return false;
  }
}; 