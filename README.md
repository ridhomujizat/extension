# CRM Screen Recorder - Extension & Desktop Integration

Sample project yang mendemonstrasikan komunikasi antara web CRM platforms dan desktop screen recorder.

## 📁 Struktur Project

```
extension/
├── extension-recorder/        # Chrome Extension
│   ├── manifest.json
│   ├── background.js          # HTTP client ke desktop
│   ├── content.js             # Detect login events
│   └── popup/                 # Status UI
│
├── sample-crm/                # Sample CRM Web App
│   └── src/App.jsx            # Login page + extension trigger
│
├── mock-desktop-server/       # Mock Wails Server
│   └── server.js              # HTTP server (port 9876)
│
└── README.md
```

## 🔄 Arsitektur

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Web CRM App   │────▶│ Chrome Extension │────▶│  Desktop App    │
│  (localhost)    │     │  (Content/BG)   │     │   (Wails)       │
│                 │     │                 │     │                 │
│ • Your CRM      │     │ • Detect Login  │     │ • HTTP Server   │
│ • Zendesk       │     │ • Forward Event │     │ • Auto Login    │
│ • Salesforce    │     │ • Show Status   │     │ • Start Record  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
     postMessage            fetch POST             :9876
```

## 🚀 Cara Menjalankan

### 1. Start Mock Desktop Server

```bash
cd mock-desktop-server
bun run start
```

Server akan jalan di `http://localhost:9876`

### 2. Load Chrome Extension

1. Buka `chrome://extensions/`
2. Enable **Developer mode**
3. Klik **Load unpacked**
4. Pilih folder `extension-recorder/`

### 3. Start Sample CRM

```bash
cd sample-crm
bun install
bun run dev
```

CRM akan jalan di `http://localhost:3000`

### 4. Test Flow

1. Buka `http://localhost:3000`
2. Login dengan email & password apapun
3. Lihat terminal mock server - akan ada log "Recording STARTED"
4. Cek extension popup - status akan "Connected" & "Recording"
5. Logout - recording akan stop

## 📨 API Endpoints

### `GET /api/health`
Check server status.

### `POST /api/login`
```json
{
  "type": "LOGIN",
  "payload": {
    "userId": "user-123",
    "email": "agent@company.com",
    "platform": "sample-crm",
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### `POST /api/logout`
```json
{
  "type": "LOGOUT",
  "payload": {
    "userId": "user-123",
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

## 🔌 Integrasi dengan Wails

Untuk mengintegrasikan dengan Wails app Anda, tambahkan HTTP server:

```go
package main

import (
    "encoding/json"
    "net/http"
)

func StartServer() {
    http.HandleFunc("/api/health", healthHandler)
    http.HandleFunc("/api/login", loginHandler)
    http.HandleFunc("/api/logout", logoutHandler)
    
    http.ListenAndServe(":9876", nil)
}

func loginHandler(w http.ResponseWriter, r *http.Request) {
    // Parse request
    var event LoginEvent
    json.NewDecoder(r.Body).Decode(&event)
    
    // Auto login & start recording
    StartRecording(event.Payload.UserId)
    
    json.NewEncoder(w).Encode(map[string]any{
        "success": true,
        "recording": map[string]any{"isRecording": true},
    })
}
```

## 📋 Web App Integration

Untuk mengintegrasikan CRM Anda sendiri:

```javascript
// Saat user login
function onUserLogin(user) {
  window.postMessage({
    type: 'CRM_LOGIN',
    payload: {
      userId: user.id,
      email: user.email,
      userName: user.name,
      platform: 'your-platform-name'
    }
  }, '*')
}

// Saat user logout
function onUserLogout() {
  window.postMessage({
    type: 'CRM_LOGOUT',
    payload: { userId: currentUser.id }
  }, '*')
}

// Listen response
window.addEventListener('message', (e) => {
  if (e.data.type === 'CRM_LOGIN_RESPONSE') {
    console.log('Recording started:', e.data.payload)
  }
})
```
