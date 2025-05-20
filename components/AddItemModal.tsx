import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import { Category, MenuItem } from "../services/menuService";

interface AddItemModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (menuItem: Omit<MenuItem, "id">) => void;
  categories: Category[];
  onAddCategory: (categoryName: string) => void;
  editingItem?: MenuItem | null;
}

const AddItemModal: React.FC<AddItemModalProps> = ({
  isVisible,
  onClose,
  onSave,
  categories,
  onAddCategory,
  editingItem,
}) => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [nameError, setNameError] = useState("");
  const [priceError, setPriceError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  // Reset form when modal opens/closes or when editing an item
  useEffect(() => {
    if (isVisible) {
      if (editingItem) {
        // Fill form with item being edited
        setName(editingItem.name);
        setPrice(editingItem.price.toString());
        setIsActive(editingItem.active);
        setSelectedCategoryId(editingItem.categoryId);
      } else {
        // Reset form for new item
        setName("");
        setPrice("");
        setIsActive(true);
        setSelectedCategoryId(categories.length > 0 ? categories[0].id : "");
      }
      setShowNewCategoryInput(false);
      setNewCategoryName("");
      setNameError("");
      setPriceError("");
      setCategoryError("");
    }
  }, [isVisible, editingItem, categories]);

  const validateForm = (): boolean => {
    let isValid = true;

    if (!name.trim()) {
      setNameError("Nome é obrigatório");
      isValid = false;
    } else {
      setNameError("");
    }

    const priceValue = parseFloat(price.replace(",", "."));
    if (!price || isNaN(priceValue) || priceValue <= 0) {
      setPriceError("Preço deve ser um valor maior que zero");
      isValid = false;
    } else {
      setPriceError("");
    }

    if (!selectedCategoryId && !showNewCategoryInput) {
      setCategoryError("Selecione uma categoria");
      isValid = false;
    } else if (showNewCategoryInput && !newCategoryName.trim()) {
      setCategoryError("Nome da nova categoria é obrigatório");
      isValid = false;
    } else {
      setCategoryError("");
    }

    return isValid;
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setShowNewCategoryInput(false);
      setNewCategoryName("");
    }
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    onSave({
      name: name.trim(),
      price: parseFloat(price.replace(",", ".")),
      active: isActive,
      categoryId: selectedCategoryId,
    });

    onClose();
  };

  // Renderização condicional do componente Picker baseado na plataforma
  const renderCategoryPicker = () => {
    if (Platform.OS === "ios") {
      return (
        <View style={styles.pickerContainerIOS}>
          <Picker
            selectedValue={selectedCategoryId}
            onValueChange={(itemValue) => setSelectedCategoryId(itemValue)}
            itemStyle={styles.pickerItemIOS}
          >
            {categories.length === 0 ? (
              <Picker.Item label="Nenhuma categoria disponível" value="" />
            ) : (
              categories.map((category) => <Picker.Item key={category.id} label={category.name} value={category.id} />)
            )}
          </Picker>
        </View>
      );
    } else {
      return (
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedCategoryId}
            onValueChange={(itemValue) => setSelectedCategoryId(itemValue)}
            style={styles.picker}
            enabled={categories.length > 0}
          >
            {categories.length === 0 ? (
              <Picker.Item label="Nenhuma categoria disponível" value="" />
            ) : (
              categories.map((category) => <Picker.Item key={category.id} label={category.name} value={category.id} />)
            )}
          </Picker>
        </View>
      );
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      avoidKeyboard
      style={styles.modal}
    >
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboardView}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{editingItem ? "Editar Item" : "Adicionar Novo Item"}</Text>

          <ScrollView style={styles.formContainer}>
            <Text style={styles.label}>Nome</Text>
            <TextInput
              style={[styles.input, nameError ? styles.inputError : null]}
              value={name}
              onChangeText={setName}
              placeholder="Nome do item"
              placeholderTextColor="#A0AEC0"
            />
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

            <Text style={styles.label}>Preço (R$)</Text>
            <TextInput
              style={[styles.input, priceError ? styles.inputError : null]}
              value={price}
              onChangeText={setPrice}
              placeholder="0,00"
              placeholderTextColor="#A0AEC0"
              keyboardType="decimal-pad"
            />
            {priceError ? <Text style={styles.errorText}>{priceError}</Text> : null}

            <View style={styles.activeContainer}>
              <Text style={styles.label}>Ativo</Text>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ false: "#767577", true: "#B9D9EB" }}
                thumbColor={isActive ? "#23395D" : "#f4f3f4"}
              />
            </View>

            <Text style={styles.label}>Categoria</Text>
            {categoryError ? <Text style={styles.errorText}>{categoryError}</Text> : null}

            {showNewCategoryInput ? (
              <View style={styles.newCategoryContainer}>
                <TextInput
                  style={styles.input}
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                  placeholder="Nome da nova categoria"
                  placeholderTextColor="#A0AEC0"
                />
                <View style={styles.newCategoryButtons}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={() => setShowNewCategoryInput(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.button, styles.addButton]} onPress={handleAddCategory}>
                    <Text style={styles.actionButtonText}>Adicionar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                {renderCategoryPicker()}
                <TouchableOpacity style={styles.newCategoryButton} onPress={() => setShowNewCategoryInput(true)}>
                  <Text style={styles.newCategoryButtonText}>+ Nova Categoria</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSave}>
              <Text style={styles.actionButtonText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
  keyboardView: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 22,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 16,
    textAlign: "center",
  },
  formContainer: {
    marginBottom: 16,
    maxHeight: "70%",
  },
  label: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#23395D",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    backgroundColor: "#FAFAFA",
    color: "#333",
  },
  inputError: {
    borderColor: "#FF3B30",
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 14,
    marginTop: 4,
    fontFamily: "Inter_400Regular",
  },
  activeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 8,
    backgroundColor: "#FAFAFA",
    marginBottom: 8,
  },
  picker: {
    height: 50,
  },
  pickerItem: {
    fontSize: 16,
    color: "#333",
  },
  // Estilos específicos para iOS
  pickerContainerIOS: {
    backgroundColor: "#FAFAFA",
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 8,
    marginBottom: 8,
    paddingVertical: 4,
  },
  pickerItemIOS: {
    fontSize: 16,
    height: 120,
    color: "#333",
  },
  newCategoryButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#23395D",
    alignItems: "center",
    marginTop: 8,
  },
  newCategoryButtonText: {
    color: "#23395D",
    fontFamily: "Inter_400Regular",
    fontSize: 16,
  },
  newCategoryContainer: {
    marginTop: 8,
  },
  newCategoryButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  button: {
    borderRadius: 8,
    padding: 14,
    flex: 1,
    marginHorizontal: 4,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F6F8FB",
    borderWidth: 1,
    borderColor: "#E1E1E1",
  },
  saveButton: {
    backgroundColor: "#23395D",
  },
  addButton: {
    backgroundColor: "#23395D",
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  actionButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
});

export default AddItemModal;
