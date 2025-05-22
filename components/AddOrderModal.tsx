import { AntDesign, Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Category, MenuItem, getAllCategories, getAllMenuItems } from "../services/menuService";
import { CreateOrderData } from "../services/orderService";

interface AddOrderModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (orderData: CreateOrderData) => Promise<void>;
}

const AddOrderModal: React.FC<AddOrderModalProps> = ({ isVisible, onClose, onSave }) => {
  // Estados para os campos do formulário
  const [table, setTable] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [details, setDetails] = useState("");
  const [selectedItems, setSelectedItems] = useState<{ itemId: string; quantity: number }[]>([]);

  // Estados para os dados do menu
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carrega os dados do menu ao abrir o modal
  useEffect(() => {
    if (isVisible) {
      loadData();
    }
  }, [isVisible]);

  // Filtra itens quando a categoria selecionada muda
  useEffect(() => {
    filterItems();
  }, [selectedCategoryId, menuItems]);

  // Função para carregar dados do menu
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [loadedCategories, loadedMenuItems] = await Promise.all([getAllCategories(), getAllMenuItems()]);

      setCategories(loadedCategories);
      setMenuItems(loadedMenuItems);
      setSelectedCategoryId(null); // Inicialmente nenhuma categoria selecionada
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      Alert.alert("Erro", "Não foi possível carregar o cardápio. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  // Filtra os itens por categoria selecionada
  const filterItems = () => {
    // Primeiro filtra apenas os itens ativos
    const activeItems = menuItems.filter(item => item.active);
    
    if (selectedCategoryId === null) {
      setFilteredItems(activeItems);
    } else {
      setFilteredItems(activeItems.filter((item) => item.categoryId === selectedCategoryId));
    }
  };

  // Função para formatar o valor em Reais
  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  // Adiciona um item ao pedido
  const addItemToOrder = (item: MenuItem) => {
    setSelectedItems((prev) => {
      // Verifica se o item já está no pedido
      const existing = prev.find((i) => i.itemId === item.id);

      if (existing) {
        // Aumenta a quantidade se já existir
        return prev.map((i) => (i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      } else {
        // Adiciona novo item com quantidade 1
        return [...prev, { itemId: item.id, quantity: 1 }];
      }
    });
  };

  // Remove um item do pedido
  const removeItemFromOrder = (itemId: string) => {
    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.itemId === itemId);

      if (existing && existing.quantity > 1) {
        // Diminui a quantidade se for maior que 1
        return prev.map((i) => (i.itemId === itemId ? { ...i, quantity: i.quantity - 1 } : i));
      } else {
        // Remove o item completamente
        return prev.filter((i) => i.itemId !== itemId);
      }
    });
  };

  // Calcula o valor total do pedido
  const calculateTotal = () => {
    return selectedItems.reduce((total, item) => {
      const menuItem = menuItems.find((mi) => mi.id === item.itemId);
      return total + (menuItem ? menuItem.price * item.quantity : 0);
    }, 0);
  };

  // Função para salvar o pedido
  const handleSave = async () => {
    // Validação básica
    if (!table.trim()) {
      Alert.alert("Erro", "Por favor, informe o número da mesa.");
      return;
    }

    if (!customerName.trim()) {
      Alert.alert("Erro", "Por favor, informe o nome do cliente.");
      return;
    }

    if (selectedItems.length === 0) {
      Alert.alert("Erro", "Por favor, adicione pelo menos um item ao pedido.");
      return;
    }

    // Cria o objeto do pedido
    const orderData: CreateOrderData = {
      table: table.trim(),
      customerName: customerName.trim(),
      items: selectedItems,
      details: details.trim(),
    };

    try {
      await onSave(orderData);
      resetForm();
      onClose();
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      Alert.alert("Erro", "Não foi possível salvar o pedido. Tente novamente.");
    }
  };

  // Reseta o formulário
  const resetForm = () => {
    setTable("");
    setCustomerName("");
    setDetails("");
    setSelectedItems([]);
    setSelectedCategoryId(null);
  };

  // Renderiza um item do cardápio
  const renderMenuItem = ({ item }: { item: MenuItem }) => {
    const isSelected = selectedItems.some((i) => i.itemId === item.id);
    const quantity = isSelected ? selectedItems.find((i) => i.itemId === item.id)?.quantity || 0 : 0;

    return (
      <View style={[styles.menuItemContainer, isSelected && styles.selectedMenuItem]}>
        <View style={styles.menuItemInfo}>
          <Text style={styles.menuItemName}>{item.name}</Text>
          <Text style={styles.menuItemPrice}>{formatCurrency(item.price)}</Text>
        </View>
        {isSelected ? (
          <View style={styles.quantityContainer}>
            <TouchableOpacity onPress={() => removeItemFromOrder(item.id)} style={styles.quantityButton}>
              <AntDesign name="minus" size={16} color="#E74C3C" />
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity onPress={() => addItemToOrder(item)} style={styles.quantityButton}>
              <AntDesign name="plus" size={16} color="#27AE60" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => addItemToOrder(item)} style={styles.addButton}>
            <Text style={styles.addButtonText}>Adicionar</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // Renderiza uma categoria
  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[styles.categoryButton, selectedCategoryId === item.id && styles.selectedCategoryButton]}
      onPress={() => setSelectedCategoryId(item.id)}
    >
      <Text style={[styles.categoryButtonText, selectedCategoryId === item.id && styles.selectedCategoryButtonText]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={isVisible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Novo Pedido</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#23395D" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Informações do Pedido</Text>

              <Text style={styles.inputLabel}>Mesa</Text>
              <TextInput style={styles.input} placeholder="Número da mesa" value={table} onChangeText={setTable} />

              <Text style={styles.inputLabel}>Nome do Cliente</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome do cliente"
                value={customerName}
                onChangeText={setCustomerName}
              />

              <Text style={styles.inputLabel}>Observações (opcional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Detalhes extras do pedido..."
                value={details}
                onChangeText={setDetails}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.itemsSection}>
              <Text style={styles.sectionTitle}>Itens do Pedido</Text>

              {isLoading ? (
                <ActivityIndicator size="large" color="#23395D" style={styles.loading} />
              ) : (
                <>
                  <View style={styles.totalContainer}>
                    <Text style={styles.totalLabel}>Total:</Text>
                    <Text style={styles.totalValue}>{formatCurrency(calculateTotal())}</Text>
                  </View>

                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
                    <TouchableOpacity
                      style={[styles.categoryButton, selectedCategoryId === null && styles.selectedCategoryButton]}
                      onPress={() => setSelectedCategoryId(null)}
                    >
                      <Text
                        style={[
                          styles.categoryButtonText,
                          selectedCategoryId === null && styles.selectedCategoryButtonText,
                        ]}
                      >
                        Todos
                      </Text>
                    </TouchableOpacity>

                    <FlatList
                      data={categories}
                      keyExtractor={(item) => item.id}
                      renderItem={renderCategory}
                      horizontal
                      contentContainerStyle={styles.categoriesList}
                      scrollEnabled={false}
                    />
                  </ScrollView>

                  <FlatList
                    data={filteredItems}
                    keyExtractor={(item) => item.id}
                    renderItem={renderMenuItem}
                    scrollEnabled={false}
                    style={styles.menuList}
                    ListEmptyComponent={
                      <Text style={styles.emptyText}>
                        {categories.length === 0
                          ? "Nenhuma categoria encontrada."
                          : "Nenhum item encontrado nesta categoria."}
                      </Text>
                    }
                  />
                </>
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Salvar Pedido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    width: "95%",
    maxHeight: "90%",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  closeButton: {
    padding: 5,
  },
  modalContent: {
    padding: 16,
  },
  formSection: {
    marginBottom: 20,
  },
  itemsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#555",
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#F9F9F9",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#333",
    marginBottom: 15,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  categoriesContainer: {
    maxHeight: 50,
    marginBottom: 15,
  },
  categoriesList: {
    alignItems: "center",
  },
  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "#F0F0F0",
  },
  selectedCategoryButton: {
    backgroundColor: "#23395D",
  },
  categoryButtonText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#555",
  },
  selectedCategoryButtonText: {
    color: "#FFFFFF",
  },
  menuList: {
    marginBottom: 10,
  },
  menuItemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#F9F9F9",
    borderRadius: 8,
    marginBottom: 10,
  },
  selectedMenuItem: {
    borderWidth: 1,
    borderColor: "#27AE60",
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemName: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 4,
  },
  menuItemPrice: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#555",
  },
  addButton: {
    backgroundColor: "#27AE60",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  addButtonText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    padding: 8,
  },
  quantityText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    paddingHorizontal: 10,
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#F9F9F9",
    borderRadius: 8,
    marginBottom: 15,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  totalValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#27AE60",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    padding: 16,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#F0F0F0",
    marginRight: 8,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#555",
  },
  saveButton: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#27AE60",
    alignItems: "center",
  },
  saveButtonText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  loading: {
    marginVertical: 20,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#888",
    textAlign: "center",
    padding: 20,
  },
});

export default AddOrderModal;
