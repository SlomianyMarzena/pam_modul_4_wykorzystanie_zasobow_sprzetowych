import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

export default function ProductCard({ product }) {
  if (!product) return null;

  return (
    <View style={styles.card}>
      {product.image_url ? (
        <Image
          source={{ uri: product.image_url }}
          style={styles.image}
          resizeMode="contain"
        />
      ) : (
        <View style={styles.noImage}>
          <Text style={styles.noImageText}>Brak zdjecia</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.product_name || "Nieznany produkt"}
        </Text>
        
        {product.brands ? (
          <Text style={styles.brand}>Marka: {product.brands}</Text>
        ) : null}

        {product.quantity ? (
          <Text style={styles.detail}>Pojemność: {product.quantity}</Text>
        ) : null}

        {product.categories ? (
          <Text style={styles.detail} numberOfLines={2}>
            Kategorie: {product.categories}
          </Text>
        ) : null}

        {product.ingredients ? (
          <Text style={styles.detail} numberOfLines={3}>
            Składniki: {product.ingredients}
          </Text>
        ) : null}

        <View style={styles.stats}>
          {product.nutriscore_grade && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                Nutriscore: {product.nutriscore_grade.toUpperCase()}
              </Text>
            </View>
          )}
          
          <Text style={styles.barcode}>Kod: {product.code}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e8e8e8",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  image: {
    width: 80,
    height: 100,
    borderRadius: 8,
    marginRight: 16,
  },
  noImage: {
    width: 80,
    height: 100,
    borderRadius: 8,
    marginRight: 16,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  noImageText: {
    color: "#999",
    fontSize: 12,
    textAlign: "center",
  },
  info: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  brand: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  detail: {
    fontSize: 12,
    color: "#777",
    marginBottom: 4,
  },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  badge: {
    backgroundColor: "#e3f2fd",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: "#1976d2",
    fontSize: 12,
    fontWeight: "bold",
  },
  barcode: {
    fontSize: 12,
    color: "#999",
  },
});
