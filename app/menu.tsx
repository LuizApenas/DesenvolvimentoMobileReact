import { AntDesign } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View
} from "react-native";

// Importando os componentes que criamos
import AddItemModal from "../components/AddItemModal";
import CategoryFilter from "../components/CategoryFilter";
import MenuItemCard from "../components/MenuItemCard";

// Importando os serviços e modelos
import {
  Category,
  MenuItem,
  getAllCategories,
  getAllMenuItems,
  removeMenuItem,
  saveCategory,
  saveMenuItem,
  updateMenuItem,
} from "../services/menuService";

export default function MenuScreen() {
  // Estados para armazenar dados e controlar a interface
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Função para carregar categorias do AsyncStorage
  const loadCategories = async () => {
    const loadedCategories = await getAllCategories();
    setCategories(loadedCategories);
  };

  // Função para carregar itens do cardápio do AsyncStorage
  const loadMenuItems = async () => {
    const loadedItems = await getAllMenuItems();
    setMenuItems(loadedItems);
    // Inicialmente mostrar todos os itens ou apenas os da categoria selecionada
    filterItems(loadedItems, selectedCategoryId);
  };

  // Carrega dados ao abrir a tela
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        setIsLoading(true);
        await Promise.all([loadCategories(), loadMenuItems()]);
        setIsLoading(false);
      };

      loadData();
    }, [])
  );

  // Filtra os itens quando a categoria selecionada muda
  useEffect(() => {
    filterItems(menuItems, selectedCategoryId);
  }, [selectedCategoryId, menuItems]);

  // Função para filtrar itens por categoria
  const filterItems = (items: MenuItem[], categoryId: string | null) => {
    if (categoryId === null) {
      // Mostrar todos os itens se nenhuma categoria estiver selecionada
      setFilteredItems(items);
    } else {
      // Filtrar itens pela categoria selecionada
      setFilteredItems(items.filter((item) => item.categoryId === categoryId));
    }
  };

  // Função para gerar um ID único
  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  };

  // Função para adicionar nova categoria
  const handleAddCategory = async (categoryName: string) => {
    const newCategory: Category = {
      id: generateId(),
      name: categoryName,
    };

    const success = await saveCategory(newCategory);
    if (success) {
      await loadCategories();
      // Seleciona automaticamente a nova categoria
      setSelectedCategoryId(newCategory.id);
    }
  };

  // Função para salvar novo item ou atualizar existente
  const handleSaveMenuItem = async (itemData: Omit<MenuItem, "id">) => {
    if (editingItem) {
      // Atualizando item existente
      const success = await updateMenuItem(editingItem.id, itemData);
      if (success) {
        await loadMenuItems();
      }
    } else {
      // Adicionando novo item
      const newMenuItem: MenuItem = {
        id: generateId(),
        ...itemData,
      };

      const success = await saveMenuItem(newMenuItem);
      if (success) {
        await loadMenuItems();
        // Se o item for de uma categoria específica, seleciona essa categoria
        if (selectedCategoryId === null) {
          setSelectedCategoryId(newMenuItem.categoryId);
        }
      }
    }
    setEditingItem(null);
  };

  // Função para iniciar edição de um item
  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setModalVisible(true);
  };

  // Função para excluir item do cardápio
  const handleDeleteMenuItem = async (itemId: string) => {
    setIsLoading(true);
    const success = await removeMenuItem(itemId);
    setIsLoading(false);
    
    if (success) {
      // Atualiza a lista de itens
      await loadMenuItems();
      ToastAndroid.show("Item excluído com sucesso!", ToastAndroid.SHORT);
    } else {
      ToastAndroid.show("Erro ao excluir o item", ToastAndroid.SHORT);
    }
  };

  // Renderiza um item do cardápio
  const renderMenuItem = ({ item }: { item: MenuItem }) => (
    <MenuItemCard 
      item={item} 
      onEdit={() => handleEditItem(item)} 
      onDelete={handleDeleteMenuItem}
    />
  );

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#23395D" />
        </View>
      ) : (
        <>
          {/* Filtro de categorias */}
          <CategoryFilter
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={setSelectedCategoryId}
          />

          {/* Lista de itens */}
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => item.id}
            renderItem={renderMenuItem}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {categories.length === 0
                    ? "Nenhuma categoria encontrada. Adicione uma categoria primeiro."
                    : selectedCategoryId === null
                    ? "Nenhum item encontrado no cardápio."
                    : "Nenhum item encontrado nesta categoria."}
                </Text>
              </View>
            }
          />

          {/* Botão de adicionar no canto inferior direito */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              setEditingItem(null);
              setModalVisible(true);
            }}
          >
            <AntDesign name="plus" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Modal para adicionar/editar item */}
          <AddItemModal
            isVisible={isModalVisible}
            onClose={() => {
              setModalVisible(false);
              setEditingItem(null);
            }}
            onSave={handleSaveMenuItem}
            categories={categories}
            onAddCategory={handleAddCategory}
            editingItem={editingItem}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8FB",
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 100, // Para dar espaço ao botão de adicionar
  },
  addButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: "#636E7E",
    textAlign: "center",
  },
});
