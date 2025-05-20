import { useFocusEffect, useRouter } from "expo-router"; // Import useRouter and useFocusEffect for navigation
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import FishLogo from "../assets/images/fish-logo.svg"; // Import the SVG logo
import { initializeExampleMenuData } from "../services/menuService"; // Import a função de inicialização do cardápio
import { getUserByLoginAndPin, initializeDefaultAdmin } from "../services/userService"; // Import a função de inicialização

export default function Page() {
  const router = useRouter(); // Initialize router
  const [login, setLogin] = useState("");
  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    async function prepareApp() {
      try {
        // Initialize default admin user
        await initializeDefaultAdmin();
        // Initialize example menu data
        await initializeExampleMenuData();
      } catch (e) {
        console.warn("Error during app preparation:", e);
      }
    }

    prepareApp();
  }, []);

  // Clear login fields when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      setLogin("");
      setPin("");
      setLoginError("");
      return () => {
        // Optional: cleanup if needed when the screen goes out of focus
        // console.log("Login screen out of focus");
      };
    }, [])
  );

  const handleLogin = async () => {
    // Fechar o teclado quando o usuário clica no botão de login
    Keyboard.dismiss();

    if (!login.trim() || !pin.trim()) {
      setLoginError("Usuário e PIN são obrigatórios.");
      return;
    }
    setLoginError(""); // Clear previous errors

    try {
      const user = await getUserByLoginAndPin(login, pin);
      if (user) {
        // Navigate to dashboard on successful login
        // Pass user's name and role to the dashboard screen
        router.push({
          pathname: "/dashboard",
          params: { userName: user.name, userRole: user.role },
        });
      } else {
        setLoginError("Login ou PIN inválido.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setLoginError("Ocorreu um erro ao tentar fazer login.");
      Alert.alert("Erro de Login", "Não foi possível conectar. Tente novamente mais tarde.");
    }
  };

  // Função para fechar o teclado ao tocar fora dos inputs
  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboardAvoidContainer}>
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <FishLogo width={100} height={100} fill="#23395D" style={styles.logo} />
            <Text style={styles.title}>Peixaria do Luiz</Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Usuário (login)"
                placeholderTextColor={Platform.OS === "ios" ? "#8A96A8" : "#A0AEC0"}
                value={login}
                onChangeText={setLogin}
                autoCapitalize="none"
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="PIN"
                placeholderTextColor={Platform.OS === "ios" ? "#8A96A8" : "#A0AEC0"}
                secureTextEntry
                value={pin}
                onChangeText={setPin}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
            </View>

            {loginError ? <Text style={styles.errorTextGlobal}>{loginError}</Text> : null}

            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              <Text style={styles.loginButtonText}>Entrar</Text>
            </TouchableOpacity>

            <Text style={styles.registerText}>Precisa cadastrar? Fale com o gerente.</Text>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoidContainer: {
    flex: 1,
    backgroundColor: "#F6F8FB", // Gelo
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#F6F8FB", // Gelo
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 24, // Adicional de espaço inferior para iOS
  },
  logo: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    color: "#23395D",
    marginBottom: 40,
    fontFamily: "Inter_700Bold",
  },
  inputContainer: {
    width: "80%", // Ensure inputs are not too wide
    marginBottom: 15, // Spacing between input fields
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#23395D",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === "ios" ? 15 : 12, // Ajuste para iOS
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#23395D",
    width: "100%",
  },
  loginButton: {
    backgroundColor: "#27AE60", // Verde
    paddingHorizontal: 30,
    paddingVertical: Platform.OS === "ios" ? 16 : 15, // Ajuste para iOS
    borderRadius: 8,
    marginTop: 15, // Aumentado para dar mais espaço
    width: "80%",
    alignItems: "center",
    justifyContent: "center", // Centralização adequada para iOS
    minHeight: 50, // Altura mínima para melhor toque
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  registerText: {
    color: "#23395D",
    fontSize: 14,
    marginTop: 25,
    fontFamily: "Inter_400Regular",
  },
  errorTextGlobal: {
    fontSize: 14,
    color: "#E74C3C",
    marginBottom: 10, // Space before the login button
    textAlign: "center",
    width: "80%",
    fontFamily: "Inter_400Regular",
  },
});
