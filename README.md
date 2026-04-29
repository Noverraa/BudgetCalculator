# 💰 Budget Calculator — React Native Expo App

A beautiful, full-featured budget tracking app for iOS & Android built with **Expo Go**.

---

## ✨ Features

- **Dark & Light Mode** — Toggle with one tap, persisted via AsyncStorage
- **Add Income & Expense** — With categories, amounts, and notes
- **Category Icons** — Visual icons for Food, Transport, Shopping, Salary, etc.
- **Dashboard** — Balance overview, quick actions, recent transactions
- **Monthly Budget** — Set a budget limit with progress bar & overspend alerts
- **Statistics Screen** — Bar charts, savings rate, category breakdowns
- **Search & Filter** — Find transactions by type or keyword
- **Local Storage** — All data persists via `@react-native-async-storage/async-storage`
- **Clear All Data** — Reset everything from Settings
- **Indian Rupee (₹)** — Currency formatted for Indian users

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npx expo start

# 3. Scan the QR code with Expo Go app on your phone
```

### Running on Emulator

```bash
# Android
npx expo start --android

# iOS (macOS only)
npx expo start --ios
```

---

## 📁 Project Structure

```
BudgetCalculator/
├── App.js                        # Root app with navigation
├── app.json                      # Expo configuration
├── package.json
├── babel.config.js
└── src/
    ├── context/
    │   ├── ThemeContext.js        # Dark/light theme + AsyncStorage
    │   └── BudgetContext.js      # All budget data + AsyncStorage
    ├── screens/
    │   ├── HomeScreen.js          # Dashboard
    │   ├── AddTransactionScreen.js
    │   ├── TransactionsScreen.js  # Full list with search/filter
    │   ├── StatsScreen.js         # Charts & analytics
    │   └── SettingsScreen.js      # Theme, budget limit, data management
    └── utils/
        └── helpers.js             # Currency & date formatters
```

---

## 🎨 Screens

| Screen | Description |
|--------|-------------|
| **Home** | Balance card, income/expense summary, budget progress, recent transactions |
| **Add Transaction** | Type selector, amount input, category picker, note field |
| **Transactions** | All transactions with search and type filter |
| **Statistics** | Monthly bar chart, savings rate, category breakdowns |
| **Settings** | Theme toggle, monthly budget, data management |

---

## 🔒 Data Storage

All data is stored locally on the device using AsyncStorage:
- `@budget_data` — All transactions (JSON array)
- `@budget_limit` — Monthly budget amount
- `@budget_theme` — Dark/light preference

No internet connection required. No data leaves the device.

---

## 🛠 Tech Stack

- **React Native** + **Expo SDK 51**
- **React Navigation** — Stack navigation
- **AsyncStorage** — Local data persistence
- **expo-linear-gradient** — Beautiful gradient UI
- **@expo/vector-icons (Feather)** — Icons

---

## 📦 Build for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for Android APK
eas build --platform android --profile preview

# Build for iOS (requires Apple Developer account)
eas build --platform ios
```
