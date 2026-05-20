import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import ProductCard from "./components/ProductCard";
import HistoryList from "./components/HistoryList";
import { getHistory, saveToHistory, clearHistory } from "./utils/storage";

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const isScanningRef = useRef(false);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [historyData, setHistoryData] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    const data = await getHistory();
    setHistoryData(data);
  }

  const handleBarCodeScanned = async ({ type, data }) => {
    if (isScanningRef.current) return;
    isScanningRef.current = true;
    setScanned(true);
    setLoading(true);
    setErrorMsg("");
    setProduct(null);

    try {
      // Kody produktów zazwyczaj składają się z samych cyfr. 
      // Jeśli użytkownik zeskanuje np. QR kod z linkiem, API zwróci błąd HTML.
      if (!/^\d+$/.test(data)) {
        throw new Error("Zeskanowany kod nie jest standardowym kodem kreskowym.");
      }

      const response = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${data}.json`
      );

      if (!response.ok) {
        throw new Error(`Brak produktu w bazie lub błąd serwera (${response.status})`);
      }

      const json = await response.json();

      if (json.status === 1 && json.product) {
        const prodData = {
          code: data,
          product_name: json.product.product_name,
          brands: json.product.brands,
          image_url: json.product.image_url,
          nutriscore_grade: json.product.nutriscore_grade,
          quantity: json.product.quantity,
          categories: json.product.categories,
          ingredients: json.product.ingredients_text || json.product.ingredients_text_en || "",
        };
        setProduct(prodData);
        // Zapisz do historii
        const newHistory = await saveToHistory(prodData);
        setHistoryData(newHistory);
      } else {
        setErrorMsg("Nie znaleziono produktu w bazie Open Food Facts.");
      }
    } catch (error) {
      console.error("Blad w skanerze:", error);
      setErrorMsg("Blad: " + (error.message || "Nieznany blad"));
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    isScanningRef.current = false;
    setScanned(false);
    setProduct(null);
    setErrorMsg("");
  };

  const handleClearHistory = async () => {
    await clearHistory();
    setHistoryData([]);
  };

  // Obsluga braku uprawnien
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1976d2" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>
          Aplikacja potrzebuje dostepu do aparatu, aby skanowac kody.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={requestPermission}>
          <Text style={styles.btnText}>Przyznaj dostep</Text>
        </Pressable>
      </View>
    );
  }

  // Widok historii
  if (showHistory) {
    return (
      <HistoryList
        history={historyData}
        onClose={() => setShowHistory(false)}
        onClear={handleClearHistory}
      />
    );
  }

  // Glowny widok (Skaner)
  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: [
            "ean13",
            "ean8",
            "upc_a",
            "upc_e",
          ],
        }}
      />
      
      {/* Ciemny overlay z miejscem na skan */}
      <View style={styles.overlay}>
        <View style={styles.topOverlay}>
          <Text style={styles.title}>Skaner Produktow</Text>
        </View>
        <View style={styles.middleOverlay}>
          <View style={styles.sideOverlay} />
          <View style={styles.scanArea} />
          <View style={styles.sideOverlay} />
        </View>
        <View style={styles.bottomOverlay}>
           {!scanned && (
              <Text style={styles.scanInstruction}>
                Nakieruj aparat na kod kreskowy
              </Text>
           )}
        </View>
      </View>

      {/* Przycisk historii (widoczny tylko jesli nie ma popupu) */}
      {!scanned && (
        <Pressable
          style={styles.historyBtn}
          onPress={() => setShowHistory(true)}
        >
          <Text style={styles.historyBtnText}>Historia</Text>
        </Pressable>
      )}

      {/* Wyniki skanowania (popup) */}
      {scanned && (
        <View style={styles.resultContainer}>
          {loading && (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#1976d2" />
              <Text style={styles.loadingText}>Szukanie produktu...</Text>
            </View>
          )}

          {errorMsg !== "" && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {product && (
            <View style={styles.productBox}>
              <ProductCard product={product} />
            </View>
          )}

          {!loading && (
            <Pressable style={styles.primaryBtn} onPress={resetScanner}>
              <Text style={styles.btnText}>Skanuj ponownie</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f5f5f5",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  primaryBtn: {
    backgroundColor: "#1976d2",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  topOverlay: {
    flex: 1,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 20,
  },
  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  middleOverlay: {
    flexDirection: "row",
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  scanArea: {
    width: 250,
    height: 150,
    borderWidth: 2,
    borderColor: "#fff",
    backgroundColor: "transparent",
  },
  bottomOverlay: {
    flex: 1,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingTop: 20,
    alignItems: "center",
  },
  scanInstruction: {
    color: "#fff",
    fontSize: 14,
  },
  historyBtn: {
    position: "absolute",
    top: 60,
    right: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#fff",
  },
  historyBtnText: {
    color: "#fff",
    fontWeight: "bold",
  },
  resultContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  loadingBox: {
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    color: "#666",
    fontSize: 16,
  },
  errorBox: {
    padding: 16,
    backgroundColor: "#ffebee",
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: "#c62828",
    fontSize: 14,
    textAlign: "center",
  },
  productBox: {
    marginBottom: 8,
  },
});
