# Zadanie 4.7 Skaner produktu spożywczego

Aplikacja zrealizowana zgodnie z wymogami modułu 4: wykorzystuje zasoby sprzętowe (aparat) oraz komunikuje się z zewnętrznym darmowym API (OpenFoodFacts) z zapisem historii skanów na urządzeniu.

## Cel aplikacji
Aplikacja ma korzystać z wbudowanego aparatu jako źródła danych wejściowych, aby odczytywać kody kreskowe produktów. Zeskanowany kod jest następnie wysyłany do zewnętrznego serwisu Open Food Facts, aby pobrać i wyświetlić nazwę produktu, markę oraz cechy żywieniowe (np. Nutriscore).

## Zrealizowane funkcjonalności

### 1. Zasoby sprzętowe i uprawnienia
- Wykorzystano pakiet `expo-camera` (`CameraView` oraz hook `useCameraPermissions`).
- Aplikacja w pierwszej kolejności prosi użytkownika o dostęp do aparatu.
- Gdy brak dostępu – wyświetlany jest czytelny komunikat z prośbą o uprawnienia i specjalnym przyciskiem do ich wymuszenia.

### 2. Skanowanie i połączenie z publicznym API
- Po nakierowaniu kamery na kod kreskowy (np. standardowy kod na batoniku) aplikacja blokuje aparat i wysyła zapytanie `GET` do `https://world.openfoodfacts.org/api/v2/product/{kod}.json`.
- Wyświetlany jest wskaźnik ładowania podczas oczekiwania na odpowiedź z serwera.
- Po poprawnej odpowiedzi renderowane są informacje o produkcie (komponent `ProductCard`).

### 3. Obsługa błędów i stanów
- W przypadku, gdy produktu nie ma w darmowej bazie OpenFoodFacts lub zapytanie sieciowe się nie powiedzie, aplikacja obsłuży ten wyjątek.
- Zamiast crashu, użytkownik otrzymuje czerwony komunikat błędu z przyciskiem umożliwiającym ponowne skanowanie.

### 4. Rozszerzenie: Zapis historii skanów
- Zainstalowano i zaimplementowano paczkę `@react-native-async-storage/async-storage`.
- Każdy poprawnie zeskanowany produkt jest dodawany do pamięci lokalnej telefonu (ograniczono historię do 50 wyników w celu oszczędności pamięci).
- Dostęp do widoku z listą zeskanowanych produktów umożliwia przycisk "Historia", co udowadnia umiejętność pracy z widokami oraz storage.
- Historię można wyczyścić.

## Struktura kodu
```
pam_modul_4_skaner/
├── App.js                   ← Zarządzanie kamerą, stanem, zapytaniami API i widokami
├── components/
│   ├── ProductCard.js       ← Komponent karty pojedynczego produktu (w tym zdjęcie i Nutriscore)
│   └── HistoryList.js       ← Komponent renderujący FlatList z poprzednio skanowanymi produktami
└── utils/
    └── storage.js           ← Logika operacji na AsyncStorage (odczyt, zapis, usuwanie)
```

## Wykorzystane biblioteki i API
- React Native & Expo
- `expo-camera`
- `@react-native-async-storage/async-storage`
- [Open Food Facts API](https://world.openfoodfacts.org/data)

## Jak sprawdzić działanie aplikacji


1. Zainstaluj zależności:
   ```bash
   npm install
   ```
2. Uruchom aplikację Expo:
   ```bash
   npm start
   ```
3. Aby aplikacja działała poprawnie, należy uruchomić ją na **fizycznym telefonie** za pomocą aplikacji Expo Go (zeskanuj kod QR z terminala)
