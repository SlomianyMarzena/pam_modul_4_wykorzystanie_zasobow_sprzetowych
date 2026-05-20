import React from "react";
import { View, Text, FlatList, StyleSheet, Pressable } from "react-native";
import ProductCard from "./ProductCard";

export default function HistoryList({ history, onClose, onClear }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Historia skanowania</Text>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>Zamknij</Text>
        </Pressable>
      </View>
      
      {history.length > 0 && (
        <Pressable onPress={onClear} style={styles.clearBtn}>
          <Text style={styles.clearBtnText}>Wyczysc historie</Text>
        </Pressable>
      )}

      {history.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Brak zapisanych produktow.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, index) => item.code + "_" + index}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <ProductCard product={item} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingTop: 60,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeBtn: {
    padding: 8,
  },
  closeBtnText: {
    color: "#1976d2",
    fontSize: 16,
    fontWeight: "bold",
  },
  clearBtn: {
    alignSelf: "flex-end",
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
  },
  clearBtnText: {
    color: "#d32f2f",
    fontSize: 14,
    fontWeight: "600",
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
});
