// Background Service Worker - HTTP Communication with Desktop App
// Handles all communication between content scripts and desktop recorder

const DESKTOP_API_URL = 'http://localhost:9876';

// State
let isDesktopConnected = false;
let currentUser = null;
let recordingStatus = { isRecording: false };

// ============================================
// Desktop API Communication
// ============================================

async function sendToDesktop(endpoint, data) {
    try {
        const response = await fetch(`${DESKTOP_API_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        console.log('[Background] Desktop response:', result);
        return result;
    } catch (error) {
        console.error('[Background] Failed to send to desktop:', error);
        isDesktopConnected = false;
        throw error;
    }
}

async function checkDesktopConnection() {
    try {
        const response = await fetch(`${DESKTOP_API_URL}/api/health`, {
            method: 'GET',
            signal: AbortSignal.timeout(3000)
        });

        if (response.ok) {
            isDesktopConnected = true;
            const data = await response.json();
            recordingStatus = data.recording || { isRecording: false };
            return true;
        }
    } catch (error) {
        isDesktopConnected = false;
    }
    return false;
}

// ============================================
// Event Handlers
// ============================================

async function handleLogin(payload) {
    console.log('[Background] Processing login:', payload);

    currentUser = payload;

    try {
        const result = await sendToDesktop('/api/login', {
            type: 'LOGIN',
            payload: {
                ...payload,
                timestamp: new Date().toISOString()
            }
        });

        isDesktopConnected = true;
        recordingStatus = result.recording || { isRecording: true };

        // Notify all tabs about status change
        broadcastStatus();

        return { success: true, recording: recordingStatus };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

async function handleLogout(payload) {
    console.log('[Background] Processing logout:', payload);

    try {
        const result = await sendToDesktop('/api/logout', {
            type: 'LOGOUT',
            payload: {
                ...payload,
                timestamp: new Date().toISOString()
            }
        });

        currentUser = null;
        recordingStatus = { isRecording: false };

        broadcastStatus();

        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function broadcastStatus() {
    chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
                type: 'STATUS_UPDATE',
                payload: {
                    isDesktopConnected,
                    currentUser,
                    recordingStatus
                }
            }).catch(() => { }); // Ignore errors for tabs without content script
        });
    });
}

// ============================================
// Message Listener
// ============================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('[Background] Received:', message.type, 'from:', sender.tab?.url || 'popup');

    switch (message.type) {
        case 'LOGIN':
            handleLogin(message.payload).then(sendResponse);
            return true; // Async response

        case 'LOGOUT':
            handleLogout(message.payload).then(sendResponse);
            return true;

        case 'GET_STATUS':
            checkDesktopConnection().then(() => {
                sendResponse({
                    isDesktopConnected,
                    currentUser,
                    recordingStatus
                });
            });
            return true;

        case 'CHECK_CONNECTION':
            checkDesktopConnection().then(connected => {
                sendResponse({ connected });
            });
            return true;

        default:
            sendResponse({ error: 'Unknown message type' });
    }
});

// ============================================
// Initialization
// ============================================

// Check desktop connection on startup
checkDesktopConnection().then(connected => {
    console.log('[Background] Desktop connection:', connected ? 'OK' : 'Not available');
});

// Periodically check connection
setInterval(checkDesktopConnection, 30000);

console.log('[Background] CRM Recorder Bridge started');
