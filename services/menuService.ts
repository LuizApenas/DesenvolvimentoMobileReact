import AsyncStorage from "@react-native-async-storage/async-storage";

// Keys for storing menu items and categories in AsyncStorage
const MENU_ITEMS_STORAGE_KEY = "menuItems";
const CATEGORIES_STORAGE_KEY = "categories";

// Define the MenuItem structure
export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  active: boolean;
}

// Define the Category structure
export interface Category {
  id: string;
  name: string;
}

/**
 * Retrieves all menu items from AsyncStorage.
 * @returns {Promise<MenuItem[]>} A promise that resolves to an array of menu items, or an empty array if none found.
 */
export const getAllMenuItems = async (): Promise<MenuItem[]> => {
  try {
    const menuItemsJson = await AsyncStorage.getItem(MENU_ITEMS_STORAGE_KEY);
    return menuItemsJson ? JSON.parse(menuItemsJson) : [];
  } catch (error) {
    console.error("Error getting menu items from AsyncStorage:", error);
    return []; // Return empty array in case of an error
  }
};

/**
 * Retrieves all categories from AsyncStorage.
 * @returns {Promise<Category[]>} A promise that resolves to an array of categories, or an empty array if none found.
 */
export const getAllCategories = async (): Promise<Category[]> => {
  try {
    const categoriesJson = await AsyncStorage.getItem(CATEGORIES_STORAGE_KEY);
    return categoriesJson ? JSON.parse(categoriesJson) : [];
  } catch (error) {
    console.error("Error getting categories from AsyncStorage:", error);
    return []; // Return empty array in case of an error
  }
};

/**
 * Saves a new menu item to AsyncStorage.
 * @param {MenuItem} newMenuItem - The menu item object to save.
 * @returns {Promise<boolean>} A promise that resolves to true if saved successfully, false otherwise.
 */
export const saveMenuItem = async (newMenuItem: MenuItem): Promise<boolean> => {
  try {
    const existingMenuItems = await getAllMenuItems();
    const updatedMenuItems = [...existingMenuItems, newMenuItem];
    await AsyncStorage.setItem(MENU_ITEMS_STORAGE_KEY, JSON.stringify(updatedMenuItems));
    console.log("Menu item saved successfully:", newMenuItem.name);
    return true; // Indicate success
  } catch (error) {
    console.error("Error saving menu item to AsyncStorage:", error);
    return false; // Indicate failure
  }
};

/**
 * Saves a new category to AsyncStorage.
 * @param {Category} newCategory - The category object to save.
 * @returns {Promise<boolean>} A promise that resolves to true if saved successfully, false otherwise.
 */
export const saveCategory = async (newCategory: Category): Promise<boolean> => {
  try {
    const existingCategories = await getAllCategories();

    // Check if a category with the same name already exists
    const categoryExists = existingCategories.some(
      (category) => category.name.toLowerCase() === newCategory.name.toLowerCase()
    );

    if (categoryExists) {
      console.warn(`Category with name "${newCategory.name}" already exists.`);
      return false; // Indicate failure due to duplicate name
    }

    const updatedCategories = [...existingCategories, newCategory];
    await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(updatedCategories));
    console.log("Category saved successfully:", newCategory.name);
    return true; // Indicate success
  } catch (error) {
    console.error("Error saving category to AsyncStorage:", error);
    return false; // Indicate failure
  }
};

/**
 * Updates an existing menu item in AsyncStorage.
 * @param {string} menuItemId - The ID of the menu item to update.
 * @param {Partial<MenuItem>} updatedMenuItemData - An object containing the menu item data to update.
 * @returns {Promise<boolean>} A promise that resolves to true if updated successfully, false otherwise.
 */
export const updateMenuItem = async (menuItemId: string, updatedMenuItemData: Partial<MenuItem>): Promise<boolean> => {
  try {
    const existingMenuItems = await getAllMenuItems();
    const menuItemIndex = existingMenuItems.findIndex((item) => item.id === menuItemId);

    if (menuItemIndex === -1) {
      console.warn(`Menu item with ID "${menuItemId}" not found for update.`);
      return false; // Indicate menu item not found
    }

    // Create the updated menu item object
    const updatedMenuItem = { ...existingMenuItems[menuItemIndex], ...updatedMenuItemData };
    // Replace the old menu item object with the updated one
    existingMenuItems[menuItemIndex] = updatedMenuItem;

    await AsyncStorage.setItem(MENU_ITEMS_STORAGE_KEY, JSON.stringify(existingMenuItems));
    console.log("Menu item updated successfully:", menuItemId);
    return true; // Indicate success
  } catch (error) {
    console.error("Error updating menu item in AsyncStorage:", error);
    return false; // Indicate failure
  }
};

/**
 * Updates an existing category in AsyncStorage.
 * @param {string} categoryId - The ID of the category to update.
 * @param {Partial<Category>} updatedCategoryData - An object containing the category data to update.
 * @returns {Promise<boolean>} A promise that resolves to true if updated successfully, false otherwise.
 */
export const updateCategory = async (categoryId: string, updatedCategoryData: Partial<Category>): Promise<boolean> => {
  try {
    const existingCategories = await getAllCategories();
    const categoryIndex = existingCategories.findIndex((category) => category.id === categoryId);

    if (categoryIndex === -1) {
      console.warn(`Category with ID "${categoryId}" not found for update.`);
      return false; // Indicate category not found
    }

    // Check if name is being updated and if it would create a duplicate
    if (updatedCategoryData.name) {
      const nameExists = existingCategories.some(
        (category, index) =>
          index !== categoryIndex && category.name.toLowerCase() === updatedCategoryData.name?.toLowerCase()
      );

      if (nameExists) {
        console.warn(`Cannot update category. Name "${updatedCategoryData.name}" is already in use.`);
        return false; // Indicate failure due to duplicate name
      }
    }

    // Create the updated category object
    const updatedCategory = { ...existingCategories[categoryIndex], ...updatedCategoryData };
    // Replace the old category object with the updated one
    existingCategories[categoryIndex] = updatedCategory;

    await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(existingCategories));
    console.log("Category updated successfully:", categoryId);
    return true; // Indicate success
  } catch (error) {
    console.error("Error updating category in AsyncStorage:", error);
    return false; // Indicate failure
  }
};

/**
 * Removes a menu item from AsyncStorage by its ID.
 * @param {string} menuItemId - The ID of the menu item to remove.
 * @returns {Promise<boolean>} A promise that resolves to true if removed successfully, false otherwise.
 */
export const removeMenuItem = async (menuItemId: string): Promise<boolean> => {
  try {
    const existingMenuItems = await getAllMenuItems();
    const updatedMenuItems = existingMenuItems.filter((item) => item.id !== menuItemId);

    if (existingMenuItems.length === updatedMenuItems.length) {
      console.warn(`Menu item with ID "${menuItemId}" not found for removal.`);
      return false; // Indicate menu item not found
    }

    await AsyncStorage.setItem(MENU_ITEMS_STORAGE_KEY, JSON.stringify(updatedMenuItems));
    console.log("Menu item removed successfully:", menuItemId);
    return true; // Indicate success
  } catch (error) {
    console.error("Error removing menu item from AsyncStorage:", error);
    return false; // Indicate failure
  }
};

/**
 * Removes a category from AsyncStorage by its ID.
 * WARNING: Does not handle orphaned menu items that reference this category.
 * Consider handling this in app logic before removing a category.
 * @param {string} categoryId - The ID of the category to remove.
 * @returns {Promise<boolean>} A promise that resolves to true if removed successfully, false otherwise.
 */
export const removeCategory = async (categoryId: string): Promise<boolean> => {
  try {
    const existingCategories = await getAllCategories();
    const updatedCategories = existingCategories.filter((category) => category.id !== categoryId);

    if (existingCategories.length === updatedCategories.length) {
      console.warn(`Category with ID "${categoryId}" not found for removal.`);
      return false; // Indicate category not found
    }

    await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(updatedCategories));
    console.log("Category removed successfully:", categoryId);
    return true; // Indicate success
  } catch (error) {
    console.error("Error removing category from AsyncStorage:", error);
    return false; // Indicate failure
  }
};

/**
 * Gets menu items by category ID.
 * @param {string} categoryId - The ID of the category to filter by.
 * @returns {Promise<MenuItem[]>} A promise that resolves to an array of menu items in the given category.
 */
export const getMenuItemsByCategoryId = async (categoryId: string): Promise<MenuItem[]> => {
  try {
    const allMenuItems = await getAllMenuItems();
    return allMenuItems.filter((item) => item.categoryId === categoryId);
  } catch (error) {
    console.error("Error getting menu items by category ID:", error);
    return []; // Return empty array in case of an error
  }
};

/**
 * Initializes some example menu categories and items if none exist.
 * This is useful for testing and demonstration purposes.
 * @returns {Promise<void>}
 */
export const initializeExampleMenuData = async (): Promise<void> => {
  try {
    const categories = await getAllCategories();
    const menuItems = await getAllMenuItems();

    // Only initialize if no data exists
    if (categories.length === 0 && menuItems.length === 0) {
      console.log("Initializing example menu data...");

      // Create example categories
      const categoriesData: Category[] = [
        { id: "cat1", name: "Pratos Principais" },
        { id: "cat2", name: "Entradas" },
        { id: "cat3", name: "Bebidas" },
        { id: "cat4", name: "Sobremesas" },
      ];

      // Create example menu items
      const menuItemsData: MenuItem[] = [
        {
          id: "item1",
          categoryId: "cat1",
          name: "Filé à Parmegiana",
          price: 45.9,
          active: true,
        },
        {
          id: "item2",
          categoryId: "cat1",
          name: "Picanha ao Ponto",
          price: 59.9,
          active: true,
        },
        {
          id: "item3",
          categoryId: "cat2",
          name: "Bruschetta",
          price: 22.5,
          active: true,
        },
        {
          id: "item4",
          categoryId: "cat2",
          name: "Tabua de Frios",
          price: 38.9,
          active: false,
        },
        {
          id: "item5",
          categoryId: "cat3",
          name: "Refrigerante Lata",
          price: 6.5,
          active: true,
        },
        {
          id: "item6",
          categoryId: "cat3",
          name: "Suco Natural",
          price: 9.9,
          active: true,
        },
        {
          id: "item7",
          categoryId: "cat4",
          name: "Pudim",
          price: 12.5,
          active: true,
        },
        {
          id: "item8",
          categoryId: "cat4",
          name: "Sorvete Especial",
          price: 18.9,
          active: true,
        },
      ];

      // Save all the categories and menu items
      await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categoriesData));
      await AsyncStorage.setItem(MENU_ITEMS_STORAGE_KEY, JSON.stringify(menuItemsData));

      console.log("Example menu data initialized successfully.");
    } else {
      console.log("Menu data already exists, skipping initialization.");
    }
  } catch (error) {
    console.error("Error initializing example menu data:", error);
  }
};
