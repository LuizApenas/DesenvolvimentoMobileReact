// app/menu.tsx
// Dashboard screen for menu items, grouped by category
// Uses AsyncStorage service for menu items
// All comments in English, as per project standards

import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { addMenuCategory, getAllMenuCategories, MenuCategory } from "../services/menuCategoryService";
import { addMenuItem, getAllMenuItems, MenuItem, removeMenuItem, updateMenuItem } from "../services/menuService";

// Helper to format price (show with comma)
const formatPrice = (price: number) => {
  return `R$ ${price.toFixed(2).replace('.', ',')}`;
};

// Group items by categoryId
const groupByCategory = (items: MenuItem[]) => {
  const groups: { [key: string]: MenuItem[] } = {};
  items.forEach((item) => {
    if (!groups[item.categoryId]) groups[item.categoryId] = [];
    groups[item.categoryId].push(item);
  });
  return groups;
};

// Adicionar opção especial para 'Todas'
const ALL_CATEGORIES_ID = "__ALL__";

export default function MenuDashboardScreen() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(ALL_CATEGORIES_ID);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    price: "",
    categoryId: "",
    active: true,
  });
  const [newCategoryModalVisible, setNewCategoryModalVisible] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  // Load items and categories from AsyncStorage
  const loadItemsAndCategories = async () => {
    setLoading(true);
    const [items, cats] = await Promise.all([
      getAllMenuItems(),
      getAllMenuCategories(),
    ]);
    setMenuItems(items);
    setCategories(cats);
    // Seleciona a primeira categoria se não houver uma selecionada
    if (cats.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(cats[0].id);
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadItemsAndCategories();
    }, [])
  );

  // Handle remove
  const handleRemove = (id: string) => {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to remove this item?")) {
        removeMenuItem(id).then((result) => {
          if (result) {
            console.log("Item removed successfully");
          } else {
            console.warn("Failed to remove item");
          }
          loadItemsAndCategories();
        }).catch((error) => {
          console.error("Error in handleRemove (web):", error);
        });
      }
    } else {
      Alert.alert(
        "Remove Item",
        "Are you sure you want to remove this item?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Remove",
            style: "destructive",
            onPress: async () => {
              try {
                console.log("Deleting item:", id); // Debug
                const result = await removeMenuItem(id);
                if (result) {
                  console.log("Item removed successfully");
                } else {
                  console.warn("Failed to remove item");
                }
                loadItemsAndCategories();
              } catch (error) {
                console.error("Error in handleRemove:", error);
              }
            },
          },
        ]
      );
    }
  };

  // Handle activate/deactivate
  const handleToggleActive = async (item: MenuItem) => {
    await updateMenuItem(item.id, { active: !item.active });
    loadItemsAndCategories();
  };

  // Placeholder for edit (to be implemented)
  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      price: String(item.price),
      categoryId: item.categoryId,
      active: item.active,
    });
    setModalVisible(true);
  };

  // Placeholder for add (to be implemented)
  const handleAdd = () => {
    setEditingItem(null);
    setForm({ name: "", price: "", categoryId: selectedCategoryId !== ALL_CATEGORIES_ID ? selectedCategoryId : "", active: true });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.categoryId) {
      Alert.alert("Fill all fields");
      return;
    }
    // Accept comma as decimal separator
    const priceString = form.price.replace(',', '.');
    const priceNumber = Number(priceString);
    if (isNaN(priceNumber) || priceNumber < 0) {
      Alert.alert("Invalid price", "Please enter a valid number for price.");
      return;
    }
    if (editingItem) {
      await updateMenuItem(editingItem.id, {
        name: form.name,
        price: priceNumber,
        categoryId: form.categoryId,
        active: form.active,
      });
    } else {
      await addMenuItem({
        id: String(Date.now()),
        name: form.name,
        price: priceNumber,
        categoryId: form.categoryId,
        active: form.active,
      });
    }
    setModalVisible(false);
    loadItemsAndCategories();
  };

  // Função para criar nova categoria rapidamente
  const handleQuickAddCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert("Category name is required");
      return;
    }
    await addMenuCategory(newCategoryName.trim());
    setNewCategoryModalVisible(false);
    setNewCategoryName("");
    // Atualiza categorias e seleciona a nova
    const cats = await getAllMenuCategories();
    setCategories(cats);
    const newCat = cats.find(c => c.name === newCategoryName.trim());
    if (newCat) {
      setSelectedCategoryId(newCat.id);
      setForm((prev) => ({ ...prev, categoryId: newCat.id }));
    }
  };

  // Corrigindo o filtro da comanda
  const filteredItems = selectedCategoryId === ALL_CATEGORIES_ID 
    ? menuItems 
    : menuItems.filter(item => item.categoryId === selectedCategoryId);

  return (
    <View style={styles.container}>
  
      {/* Barra horizontal de categorias */}
      <View style={styles.categoryBarContainer}>
        <FlatList
          data={[{ id: ALL_CATEGORIES_ID, name: "Todas" }, ...categories]}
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
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategoryId === item.id && styles.categoryButtonTextSelected,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
      {loading ? (
        <Text style={styles.loading}>Loading...</Text>
      ) : filteredItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Sem Itens, Adicione-os</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
            <Ionicons name="add" size={24} color="#fff" />
            <Text style={styles.addButtonText}>Novo Item</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {filteredItems.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
                <Text
                  style={item.active ? styles.statusActive : styles.statusInactive}
                >
                  {item.active ? "Disponível" : "Indisponível"}
                </Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEdit(item)}
                >
                  <Ionicons name="create-outline" size={22} color="#23395D" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={item.active ? styles.deactivateButton : styles.activateButton}
                  onPress={() => handleToggleActive(item)}
                >
                  <Ionicons
                    name={item.active ? "close-circle" : "checkmark-circle"}
                    size={22}
                    color={item.active ? "#B0B0B0" : "#2ECC40"}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => handleRemove(item.id)}
                >
                  <Ionicons name="trash" size={22} color="#FF4136" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={handleAdd}>
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
      {/* Modal para adicionar/editar item */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#00000099" }}>
          <View style={{ backgroundColor: "#fff", padding: 20, borderRadius: 10, width: "90%" }}>
            <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 10 }}>
              {editingItem ? "Editar Item" : "Adicionar Item"}
            </Text>
            {/* Dropdown de categoria com botão + */}
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
              <View style={{ flex: 1, backgroundColor: "#F6F8FB", borderRadius: 8, borderWidth: 1, borderColor: "#23395D", marginRight: 8 }}>
                <Picker
                  selectedValue={form.categoryId}
                  style={{ width: "100%", minWidth: 0, height: 54, fontSize: 18 }}
                  itemStyle={{ fontSize: 18 }}
                  onValueChange={(itemValue) => setForm({ ...form, categoryId: itemValue })}
                >
                  {categories.map((cat) => (
                    <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
                  ))}
                </Picker>
              </View>
              <TouchableOpacity onPress={() => setNewCategoryModalVisible(true)} style={{ backgroundColor: "#2ECC40", borderRadius: 16, padding: 8 }}>
                <Ionicons name="add" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder="Nome do Item"
              value={form.name}
              onChangeText={text => setForm({ ...form, name: text })}
              style={{ borderBottomWidth: 1, marginBottom: 10 }}
            />
            <TextInput
              placeholder="Preço"
              value={form.price}
              onChangeText={text => setForm({ ...form, price: text })}
              keyboardType="numeric"
              style={{ borderBottomWidth: 1, marginBottom: 10 }}
            />
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
              <Text>Status: </Text>
              <Switch
                value={form.active}
                onValueChange={value => setForm({ ...form, active: value })}
              />
            </View>
            <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ marginRight: 10 }}>
                <Text style={{ color: "#23395D" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave}>
                <Text style={{ color: "#2ECC40", fontWeight: "bold" }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Modal para criar nova categoria rapidamente */}
      <Modal visible={newCategoryModalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#00000099" }}>
          <View style={{ backgroundColor: "#fff", padding: 20, borderRadius: 10, width: "90%" }}>
            <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 10 }}>Nova Categoria</Text>
            <TextInput
              placeholder="Nome da Categoria"
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              style={{ borderBottomWidth: 1, marginBottom: 20, fontSize: 16, color: "#23395D" }}
            />
            <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
              <TouchableOpacity onPress={() => setNewCategoryModalVisible(false)} style={{ marginRight: 10 }}>
                <Text style={{ color: "#23395D" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleQuickAddCategory}>
                <Text style={{ color: "#2ECC40", fontWeight: "bold" }}>Create</Text>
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
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#23395D", // azul marinho
    marginBottom: 16,
    fontFamily: "Inter",
    textAlign: "center",
  },
  loading: {
    textAlign: "center",
    marginTop: 40,
    color: "#23395D",
    fontSize: 18,
    fontFamily: "Inter",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    color: "#23395D",
    marginBottom: 20,
    fontFamily: "Inter",
  },
  scrollContent: {
    paddingBottom: 100,
  },
  categoryGroup: {
    marginBottom: 28,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#23395D",
    marginBottom: 10,
    fontFamily: "Inter",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 8,
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#23395D",
    fontFamily: "Inter",
  },
  itemPrice: {
    fontSize: 16,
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
    color: "#B0B0B0",
    fontWeight: "bold",
    marginTop: 2,
    fontFamily: "Inter",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
  },
  editButton: {
    marginRight: 10,
    padding: 6,
    backgroundColor: "#EAF0FB",
    borderRadius: 16,
  },
  activateButton: {
    marginRight: 10,
    padding: 6,
    backgroundColor: "#2ECC40",
    borderRadius: 16,
  },
  deactivateButton: {
    marginRight: 10,
    padding: 6,
    backgroundColor: "#B0B0B0",
    borderRadius: 16,
  },
  removeButton: {
    padding: 6,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FF4136",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2ECC40",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 28,
    marginTop: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 10,
    fontSize: 17,
    fontFamily: "Inter",
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 32,
    backgroundColor: "#2ECC40",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  categoryBarContainer: {
    paddingVertical: 12,
    backgroundColor: "#F6F8FB",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 0,
    marginBottom: 0,
    marginTop: -40,
  },
  categoryBar: {
    alignItems: "center",
    paddingHorizontal: 12,
  },
  categoryButton: {
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: "#23395D",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,

  },
  categoryButtonSelected: {
    backgroundColor: "#23395D",
    borderColor: "#2ECC40",
    shadowOpacity: 0.12,
    elevation: 2,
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
});

