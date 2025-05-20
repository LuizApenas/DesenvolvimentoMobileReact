import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Category } from "../services/menuService";

interface CategoryFilterProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ categories, selectedCategoryId, onSelectCategory }) => {
  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
        <TouchableOpacity
          style={[styles.categoryChip, selectedCategoryId === null ? styles.selectedChip : {}]}
          onPress={() => onSelectCategory(null)}
        >
          <Text style={[styles.categoryText, selectedCategoryId === null ? styles.selectedText : {}]}>Todos</Text>
        </TouchableOpacity>

        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[styles.categoryChip, selectedCategoryId === category.id ? styles.selectedChip : {}]}
            onPress={() => onSelectCategory(category.id)}
          >
            <Text style={[styles.categoryText, selectedCategoryId === category.id ? styles.selectedText : {}]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F6F8FB",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E1E1E1",
  },
  scrollContainer: {
    paddingHorizontal: 16,
  },
  categoryChip: {
    backgroundColor: "white",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#E1E1E1",
  },
  selectedChip: {
    backgroundColor: "#23395D",
    borderColor: "#23395D",
  },
  categoryText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "#23395D",
  },
  selectedText: {
    color: "white",
    fontFamily: "Inter_700Bold",
  },
});

export default CategoryFilter;
