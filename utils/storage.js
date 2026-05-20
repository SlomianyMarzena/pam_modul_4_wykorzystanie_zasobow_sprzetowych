import AsyncStorage from "@react-native-async-storage/async-storage";

const HISTORY_KEY = "@scanner_history";

export async function getHistory() {
  try {
    const jsonValue = await AsyncStorage.getItem(HISTORY_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error("Blad odczytu historii", e);
    return [];
  }
}

export async function saveToHistory(product) {
  try {
    const history = await getHistory();
    // Sprawdz czy produkt juz jest w historii
    const exists = history.find((p) => p.code === product.code);
    let newHistory = history;
    
    if (!exists) {
      newHistory = [product, ...history];
      // Zapisz max 50 produktow
      if (newHistory.length > 50) {
        newHistory = newHistory.slice(0, 50);
      }
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    }
    return newHistory;
  } catch (e) {
    console.error("Blad zapisu historii", e);
    return [];
  }
}

export async function clearHistory() {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error("Blad czyszczenia historii", e);
  }
}
