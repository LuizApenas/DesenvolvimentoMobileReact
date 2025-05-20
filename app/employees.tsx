import { FontAwesome5, MaterialIcons } from "@expo/vector-icons"; // For icons
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import { getAllUsers, saveNewUser, User } from "../services/userService"; // Corrected path

// Define available roles
const EMPLOYEE_ROLES = [
  { label: "Atendente", value: "atendente" },
  { label: "Cozinheiro", value: "cozinheiro" },
  { label: "Caixa", value: "caixa" },
  { label: "Gerente", value: "gerente" },
  { label: "Admin", value: "ADMIN" }, // Keep ADMIN role as per previous setup
];

export default function EmployeesScreen() {
  const params = useLocalSearchParams<{ userRole?: string }>();
  const currentUserRole = params.userRole;

  // Estados para controle de dados e interface
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "success">("add");

  // Estados do formulário
  const [newUserName, setNewUserName] = useState("");
  const [selectedRole, setSelectedRole] = useState(EMPLOYEE_ROLES[0].value);
  const [newUserCredentials, setNewUserCredentials] = useState({ login: "", pin: "" });

  // Função para carregar usuários do AsyncStorage
  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const loadedUsers = await getAllUsers();
      setUsers(loadedUsers);
    } catch (error) {
      console.error("Error loading users:", error);
      Alert.alert("Erro", "Não foi possível carregar a lista de funcionários.");
    } finally {
      setIsLoading(false);
    }
  };

  // Carregar dados ao abrir a tela
  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [])
  );

  // Funções de geração de login e PIN
  const generateLogin = () => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result = "";
    for (let i = 0; i < 4; i++) {
      result += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    result += Math.floor(10 + Math.random() * 90);
    return result;
  };

  const generatePin = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  // Abrir modal para adicionar novo funcionário
  const handleOpenAddModal = () => {
    setModalMode("add");
    setModalVisible(true);
  };

  // Função para salvar novo funcionário
  const handleSaveEmployee = async () => {
    if (!newUserName.trim()) {
      Alert.alert("Erro", "O nome do funcionário é obrigatório.");
      return;
    }

    try {
      const login = generateLogin();
      const pin = generatePin();

      const newUser: User = {
        id: Date.now().toString(),
        name: newUserName.trim(),
        login: login,
        pin: pin,
        role: selectedRole,
      };

      console.log("Tentando salvar usuário:", newUser);
      const success = await saveNewUser(newUser);

      if (success) {
        // Atualiza lista e prepara credenciais para exibição
        setUsers((prevUsers) => [...prevUsers, newUser]);
        setNewUserCredentials({ login, pin });

        console.log("Usuário salvo com sucesso. Alterando para modo de sucesso.");

        // Para evitar problemas no iOS, usamos setTimeout para garantir que a mudança de estado ocorra no próximo ciclo
        setTimeout(() => {
          setModalMode("success");
          console.log("Modal mode atualizado para:", "success");
        }, 100);
      } else {
        Alert.alert("Erro", "Não foi possível adicionar o funcionário. O login gerado pode já existir.");
      }
    } catch (error) {
      console.error("Error adding employee:", error);
      Alert.alert("Erro", "Ocorreu um erro ao adicionar o funcionário.");
    }
  };

  // Reset do formulário e fechar modal
  const handleCloseModal = () => {
    console.log("Fechando modal. Modo atual:", modalMode);

    // Primeiro fechamos o modal
    setModalVisible(false);

    // Então resetamos os valores após um pequeno delay
    setTimeout(() => {
      setNewUserName("");
      setSelectedRole(EMPLOYEE_ROLES[0].value);
      setModalMode("add");
      console.log("Modal resetado para modo:", "add");
    }, 300);
  };

  // Handler específico para o botão OK da tela de sucesso
  const handleSuccessOk = () => {
    console.log("Botão OK pressionado. Fechando modal.");
    handleCloseModal();
  };

  // Renderização de um item de usuário
  const renderEmployeeItem = ({ item }: { item: User }) => (
    <View style={styles.employeeCard}>
      <FontAwesome5 name="user-circle" size={36} color="#23395D" style={styles.profileIcon} />
      <View style={styles.employeeInfo}>
        <Text style={styles.employeeName}>{item.name}</Text>
        <View style={styles.employeeDetails}>
          <Text style={styles.detailLabel}>Login:</Text>
          <Text style={styles.detailValue}>{item.login}</Text>
        </View>
        {(currentUserRole === "ADMIN" || currentUserRole === "gerente") && (
          <View style={styles.employeeDetails}>
            <Text style={styles.detailLabel}>PIN:</Text>
            <Text style={styles.detailValue}>{item.pin}</Text>
          </View>
        )}
        <View style={styles.employeeDetails}>
          <Text style={styles.detailLabel}>Cargo:</Text>
          <Text style={styles.detailValue}>{item.role}</Text>
        </View>
      </View>
    </View>
  );

  // Renderização do conteúdo do modal
  const renderModalContent = () => {
    console.log("Renderizando modal no modo:", modalMode);
    if (modalMode === "add") {
      return (
        <>
          <Text style={styles.modalTitle}>Adicionar Novo Funcionário</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome do Funcionário"
            placeholderTextColor={Platform.OS === "ios" ? "#8A96A8" : "#A0AEC0"}
            value={newUserName}
            onChangeText={setNewUserName}
          />
          <Text style={styles.roleSelectionTitle}>Cargo:</Text>
          {EMPLOYEE_ROLES.map((role) => (
            <TouchableOpacity key={role.value} style={styles.roleOption} onPress={() => setSelectedRole(role.value)}>
              <View style={styles.radioContainer}>
                <View style={[styles.radioOuter, selectedRole === role.value && styles.radioOuterSelected]}>
                  {selectedRole === role.value && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.roleLabel}>{role.label}</Text>
              </View>
            </TouchableOpacity>
          ))}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={handleCloseModal}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSaveEmployee}>
              <Text style={styles.saveButtonText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </>
      );
    } else {
      return (
        <>
          <View style={styles.successHeader}>
            <MaterialIcons name="check-circle" size={48} color="#27AE60" />
            <Text style={styles.successTitle}>Funcionário Adicionado!</Text>
          </View>

          <Text style={styles.successMessage}>
            O funcionário foi cadastrado com sucesso. Anote as credenciais de acesso:
          </Text>

          <View style={styles.credentialsContainer}>
            <View style={styles.credentialRow}>
              <Text style={styles.credentialLabel}>Login:</Text>
              <Text style={styles.credentialValue}>{newUserCredentials.login}</Text>
            </View>
            <View style={styles.credentialRow}>
              <Text style={styles.credentialLabel}>PIN:</Text>
              <Text style={styles.credentialValue}>{newUserCredentials.pin}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.okButton} onPress={handleSuccessOk}>
            <Text style={styles.okButtonText}>OK</Text>
          </TouchableOpacity>
        </>
      );
    }
  };

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#23395D" />
        </View>
      ) : (
        <>
          {users.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhum funcionário cadastrado.</Text>
            </View>
          ) : (
            <FlatList
              data={users}
              renderItem={renderEmployeeItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
            />
          )}

          {/* Botão de adicionar no canto inferior direito */}
          {(currentUserRole === "ADMIN" || currentUserRole === "gerente") && (
            <TouchableOpacity style={styles.addButton} onPress={handleOpenAddModal}>
              <MaterialIcons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          )}

          {/* Modal unificado para adicionar funcionário e mostrar sucesso */}
          <Modal
            isVisible={isModalVisible}
            onBackdropPress={handleCloseModal}
            onBackButtonPress={handleCloseModal}
            avoidKeyboard
            style={styles.modal}
            backdropTransitionOutTiming={0}
            useNativeDriver={true}
            animationInTiming={300}
            animationOutTiming={300}
            hideModalContentWhileAnimating={true}
          >
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboardView}>
              <View style={styles.modalContent}>
                <View style={styles.dragIndicator} />
                {renderModalContent()}
              </View>
            </KeyboardAvoidingView>
          </Modal>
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: "#636E7E",
    textAlign: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  employeeCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  profileIcon: {
    marginRight: 16,
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 10,
  },
  employeeDetails: {
    flexDirection: "row",
    marginBottom: 4,
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#636E7E",
    width: 60,
  },
  detailValue: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#23395D",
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
    zIndex: 10,
  },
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
  dragIndicator: {
    width: 60,
    height: 5,
    backgroundColor: "#E0E0E0",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 20,
    textAlign: "center",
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
    marginBottom: 20,
  },
  roleSelectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 12,
  },
  roleOption: {
    marginBottom: 12,
  },
  radioContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#23395D",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  radioOuterSelected: {
    borderColor: "#23395D",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#23395D",
  },
  roleLabel: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#23395D",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  button: {
    borderRadius: 8,
    padding: 14,
    flex: 1,
    marginHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F6F8FB",
    borderWidth: 1,
    borderColor: "#E1E1E1",
  },
  saveButton: {
    backgroundColor: "#23395D",
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  // Estilos para o sucesso
  successHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#27AE60",
    marginTop: 12,
    textAlign: "center",
  },
  successMessage: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#636E7E",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 22,
  },
  credentialsContainer: {
    backgroundColor: "#F6F8FB",
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E1E1E1",
  },
  credentialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  credentialLabel: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  credentialValue: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#23395D",
    backgroundColor: "#FFFFFF",
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#E1E1E1",
    minWidth: 120,
    textAlign: "center",
  },
  okButton: {
    backgroundColor: "#27AE60",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  okButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
