# Chrome Extension & React Frontend Communication Sample

Sample project yang mendemonstrasikan komunikasi antara Chrome Extension dan React Frontend menggunakan React JS dan Bun.

## 📁 Struktur Project

```
extension/
├── extention/                 # Chrome Extension
│   ├── manifest.json          # Extension manifest (v3)
│   ├── background.js          # Service worker
│   ├── content.js             # Content script (bridge)
│   ├── icons/                 # Extension icons
│   │   ├── icon16.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   └── popup/                 # Popup UI
│       ├── popup.html
│       ├── popup.jsx
│       └── popup.css
│
├── sample-frontend/           # React Frontend
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
└── README.md                  # Dokumentasi ini
```

## 🔄 Arsitektur Komunikasi

```
┌─────────────────┐         ┌─────────────────────────────────┐
│  React Frontend │         │        Chrome Extension         │
│  (localhost)    │         │                                 │
│                 │         │  ┌───────────┐   ┌───────────┐ │
│   ┌─────────┐   │ window  │  │  Popup    │   │Background │ │
│   │  App.js │◄──┼─postMsg─┼──┤  UI       │◄──┤ Service   │ │
│   │         │   │         │  │(popup.jsx)│   │ Worker    │ │
│   └────┬────┘   │         │  └─────┬─────┘   └─────┬─────┘ │
│        │        │         │        │               │       │
│        ▼        │         │        └───────────────┘       │
│  window.post    │         │      chrome.runtime.send       │
│   Message()     │         │          Message()             │
│        │        │         │               ▲                │
│        ▼        │         │               │                │
│   ┌─────────┐   │         │        ┌──────┴──────┐         │
│   │ window  │   │         │        │  Content    │         │
│   │listener │◄──┼─────────┼────────┤  Script     │         │
│   └─────────┘   │         │        │ (content.js)│         │
│                 │         │        └─────────────┘         │
└─────────────────┘         └─────────────────────────────────┘
```

## 🚀 Cara Menjalankan

### Prerequisites

- [Bun](https://bun.sh/) sudah terinstall
- Google Chrome browser

### 1. Setup React Frontend

```bash
# Masuk ke direktori frontend
cd sample-frontend

# Install dependencies dengan Bun
bun install

# Jalankan development server
bun run dev
```

Frontend akan berjalan di `http://localhost:5173`

### 2. Load Chrome Extension

1. Buka Chrome dan navigasi ke `chrome://extensions/`
2. Aktifkan **Developer mode** (toggle di pojok kanan atas)
3. Klik **Load unpacked**
4. Pilih folder `extention/`
5. Extension akan muncul di toolbar Chrome

### 3. Test Komunikasi

1. Pastikan frontend sudah berjalan di `http://localhost:5173`
2. Buka tab baru dan navigasi ke `http://localhost:5173`
3. Tunggu sampai status menunjukkan "Connected"
4. Klik icon extension di toolbar untuk membuka popup
5. Kirim pesan dari popup → akan muncul di frontend
6. Kirim pesan dari frontend → akan muncul di popup

## 📨 Cara Komunikasi Bekerja

### Frontend → Extension

1. Frontend memanggil `window.postMessage({ type: 'FROM_FRONTEND', payload: '...' })`
2. Content script mendengarkan dengan `window.addEventListener('message', ...)`
3. Content script meneruskan ke background via `chrome.runtime.sendMessage()`
4. Background menyimpan pesan dan notify popup

### Extension → Frontend

1. Popup mengirim ke background via `chrome.runtime.sendMessage()`
2. Background mengirim ke content script via `chrome.tabs.sendMessage()`
3. Content script broadcast ke webpage via `window.postMessage()`
4. Frontend mendengarkan dengan `window.addEventListener('message', ...)`

## 🛠️ Pengembangan

### Modifikasi Extension

Setelah mengubah file extension, klik tombol refresh di `chrome://extensions/`

### Modifikasi Frontend

Vite akan auto-reload saat file berubah (Hot Module Replacement)

## 📋 Fitur

### Extension
- ✅ Modern popup UI dengan dark theme
- ✅ Kirim/terima pesan dari frontend
- ✅ Message history
- ✅ Real-time updates

### Frontend
- ✅ React + Vite + Bun
- ✅ Connection status indicator
- ✅ Kirim/terima pesan dari extension
- ✅ Message history dengan timestamps
- ✅ Responsive design

## ⚠️ Troubleshooting

### Extension tidak terdeteksi

- Pastikan extension sudah di-load di `chrome://extensions/`
- Pastikan **Developer mode** aktif
- Refresh halaman frontend

### Pesan tidak terkirim

- Buka DevTools (F12) dan cek Console untuk error
- Pastikan URL frontend adalah `localhost` (bukan `127.0.0.1`)
- Cek apakah content script sudah di-inject (lihat Console untuk log `[Content Script]`)

### "Extension not detected" terus muncul

- Refresh halaman setelah load extension
- Coba unload dan load ulang extension

## 📄 License

MIT License
