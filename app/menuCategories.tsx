// app/menuCategories.tsx
// Dashboard for menu categories and items
// All comments in English, following project standards

import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { addMenuCategory, getAllMenuCategories, MenuCategory, removeMenuCategory, updateMenuCategory } from "../services/menuCategoryService";
import { MenuItem } from "../services/menuService";

// Helper to format price (show with comma)
const formatPrice = (price: number) => `R$ ${price.toFixed(2).replace('.', ',')}`;

export default function MenuCategoriesScreen() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);

  // Load categories from AsyncStorage
  const loadCategories = async () => {
    setLoading(true);
    const cats = await getAllMenuCategories();
    setCategories(cats);
    if (cats.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(cats[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // Open modal for new or edit
  const handleOpenModal = (cat?: MenuCategory) => {
    if (cat) {
      setEditingCategory(cat);
      setCategoryName(cat.name);
    } else {
      setEditingCategory(null);
      setCategoryName("");
    }
    setModalVisible(true);
  };

  // Save category (create or edit)
  const handleSaveCategory = async () => {
    if (!categoryName.trim()) {
      Alert.alert("Category name is required");
      return;
    }
    if (editingCategory) {
      await updateMenuCategory(editingCategory.id, { name: categoryName.trim() });
    } else {
      await addMenuCategory(categoryName.trim());
    }
    setModalVisible(false);
    loadCategories();
  };

  // Remove category
  const handleRemoveCategory = (cat: MenuCategory) => {
    Alert.alert(
      "Remove Category",
      `Are you sure you want to remove the category "${cat.name}"? All items in this category will also be removed.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            await removeMenuCategory(cat.id);
            // If the removed category was selected, select another
            setSelectedCategoryId((prev) => (prev === cat.id && categories.length > 1 ? categories.find(c => c.id !== cat.id)?.id || null : prev));
            loadCategories();
          },
        },
      ]
    );
  };

  // Get items of selected category
  const selectedCategory = categories.find((cat) => cat.id === selectedCategoryId);
  const items: MenuItem[] = selectedCategory ? selectedCategory.items : [];

  return (
    <View style={styles.container}>
      {/* Horizontal category bar */}
      <View style={styles.categoryBarContainer}>
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.categoryBar}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryButton,
                selectedCategoryId === item.id && styles.categoryButtonSelected,
              ]}
              onPress={() => setSelectedCategoryId(item.id)}
              onLongPress={() => handleOpenModal(item)}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategoryId === item.id && styles.categoryButtonTextSelected,
                ]}
              >
                {item.name}
              </Text>
              <TouchableOpacity
                style={styles.removeCategoryButton}
                onPress={() => handleRemoveCategory(item)}
              >
                <MaterialIcons name="delete" size={18} color="#FF4136" />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ListFooterComponent={
            <TouchableOpacity style={styles.addCategoryButton} onPress={() => handleOpenModal()}>
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          }
        />
      </View>

      {/* Items list */}
      <Text style={styles.itemsTitle}>Items</Text>
      {loading ? (
        <Text style={styles.loading}>Loading...</Text>
      ) : items.length === 0 ? (
        <Text style={styles.emptyText}>No items in this category.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.itemsList}>
          {items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
                <Text style={item.active ? styles.statusActive : styles.statusInactive}>
                  {item.active ? "Active" : "Inactive"}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Modal for create/edit category */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingCategory ? "Edit Category" : "New Category"}</Text>
            <TextInput
              placeholder="Category name"
              value={categoryName}
              onChangeText={setCategoryName}
              style={styles.input}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveCategory} style={styles.saveButton}>
                <Text style={styles.saveButtonText}>{editingCategory ? "Save" : "Create"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8FB",
    paddingTop: 40,
    paddingHorizontal: 0,
  },
  categoryBarContainer: {
    paddingVertical: 10,
    backgroundColor: "#F6F8FB",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  categoryBar: {
    alignItems: "center",
    paddingHorizontal: 8,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#23395D",
  },
  categoryButtonSelected: {
    backgroundColor: "#23395D",
  },
  categoryButtonText: {
    color: "#23395D",
    fontFamily: "Inter",
    fontWeight: "bold",
    fontSize: 16,
  },
  categoryButtonTextSelected: {
    color: "#fff",
  },
  removeCategoryButton: {
    marginLeft: 8,
    padding: 2,
  },
  addCategoryButton: {
    backgroundColor: "#2ECC40",
    borderRadius: 20,
    padding: 8,
    marginLeft: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  itemsTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#23395D",
    marginTop: 20,
    marginBottom: 10,
    marginLeft: 16,
    fontFamily: "Inter",
  },
  itemsList: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#23395D",
    fontFamily: "Inter",
  },
  itemPrice: {
    fontSize: 15,
    color: "#23395D",
    marginTop: 2,
    fontFamily: "Inter",
  },
  statusActive: {
    color: "#2ECC40",
    fontWeight: "bold",
    marginTop: 2,
    fontFamily: "Inter",
  },
  statusInactive: {
    color: "#b85a5a",
    fontWeight: "bold",
    marginTop: 2,
    fontFamily: "Inter",
  },
  loading: {
    textAlign: "center",
    marginTop: 40,
    color: "#23395D",
  },
  emptyText: {
    fontSize: 16,
    color: "#23395D",
    marginTop: 40,
    textAlign: "center",
    fontFamily: "Inter",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000099",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: "90%",
  },
  modalTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 10,
    color: "#23395D",
    fontFamily: "Inter",
  },
  input: {
    borderBottomWidth: 1,
    borderColor: "#23395D",
    marginBottom: 20,
    fontSize: 16,
    fontFamily: "Inter",
    color: "#23395D",
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  cancelButton: {
    marginRight: 16,
  },
  cancelButtonText: {
    color: "#23395D",
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Inter",
  },
  saveButton: {
    backgroundColor: "#2ECC40",
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Inter",
  },
}); 