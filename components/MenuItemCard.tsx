import { AntDesign } from "@expo/vector-icons";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MenuItem } from "../services/menuService";

interface MenuItemCardProps {
  item: MenuItem;
  onEdit: () => void;
  onDelete: (itemId: string) => void;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onEdit, onDelete }) => {
  // Format price with 2 decimal places and R$ symbol
  const formattedPrice = `R$ ${item.price.toFixed(2).replace(".", ",")}`;

  const handleDelete = () => {
    Alert.alert(
      "Confirmar exclusão",
      `Deseja realmente excluir o item "${item.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", 
          onPress: () => onDelete(item.id),
          style: "destructive"
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.content} onPress={onEdit}>
        <View style={styles.headerContainer}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={[styles.statusIndicator, item.active ? styles.activeIndicator : styles.inactiveIndicator]}>
            <Text style={styles.statusText}>{item.active ? "Ativo" : "Inativo"}</Text>
          </View>
        </View>
        <Text style={styles.price}>{formattedPrice}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <AntDesign name="delete" size={22} color="#E74C3C" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    flexDirection: "row",
  },
  content: {
    padding: 16,
    flex: 1,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    flex: 1,
  },
  statusIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  activeIndicator: {
    backgroundColor: "#EBFBF2",
  },
  inactiveIndicator: {
    backgroundColor: "#FFF1F0",
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#23395D",
  },
  price: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#636E7E",
  },
  deleteButton: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    borderLeftWidth: 1,
    borderLeftColor: "#F0F0F0",
  },
});

export default MenuItemCard;
