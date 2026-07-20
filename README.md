# رامر زونا — Expiry Tracker Mobile App

React Native + Expo mobile app connecting to the Node.js backend.

## Project Structure

```
src/
├── screens/
│   ├── HomeScreen.js          # Dashboard with stats + expiring list
│   ├── AddProductScreen.js    # Manual entry + barcode + file upload
│   ├── ScannerScreen.js       # Barcode scanner with Open Food Facts lookup
│   ├── ManageScreen.js        # Full product list with search
│   ├── EditProductScreen.js   # Edit a product
│   ├── NotificationsScreen.js # Push notification settings + alert list
│   └── SettingsScreen.js      # Backend URL config + connection test
├── components/
│   └── index.js               # Shared UI components
├── services/
│   ├── api.js                 # Axios client connecting to Node.js backend
│   └── notifications.js       # Expo push notifications
├── navigation/
│   └── AppNavigator.js        # Bottom tabs + nested stacks
└── theme.js                   # Colors, spacing, typography
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Start the app
```bash
npx expo start
```

Scan the QR code with the **Expo Go** app on your phone.

### 3. Configure backend URL
Open the app → ⚙️ Settings → enter your backend URL:
- Local:      `http://YOUR_PC_IP:3000` (use your local network IP, not localhost)
- Production: `https://yourapp.up.railway.app`

> ⚠️ On a real phone, use your PC's local network IP (e.g. 192.168.1.5:3000), not localhost.

## Features

| Feature | Description |
|---------|-------------|
| Dashboard | Stats cards + color-coded expiring product list |
| Barcode scanner | Scan any product barcode, auto-fills name via Open Food Facts |
| Add product | Manual form or CSV/PDF file upload |
| Push notifications | Daily 9AM alert, badge on app icon |
| Edit / Delete | Full product management |
| Live sync | Same MongoDB data as desktop app and Telegram bot |

## Status colors

| Color | Days left |
|-------|-----------|
| 🔴 Critical | ≤ 7 days |
| 🟠 Soon | 8–30 days |
| 🟡 Watch | 31–90 days |
| 🟢 Safe | > 90 days |

## Build for production

```bash
npx eas build --platform android
npx eas build --platform ios
```
