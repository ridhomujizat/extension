// Background Service Worker
// Menangani komunikasi antara content script dan popup

let connectedTabs = new Map();
let messageLog = [];

// Listen for messages from content script atau popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('[Background] Received message:', message, 'from:', sender);

    switch (message.type) {
        case 'FROM_CONTENT_SCRIPT':
            // Pesan dari content script (berasal dari frontend)
            handleFromContentScript(message, sender);
            sendResponse({ success: true, message: 'Message received by background' });
            break;

        case 'FROM_POPUP':
            // Pesan dari popup, kirim ke active tab
            handleFromPopup(message);
            sendResponse({ success: true, message: 'Message sent to content script' });
            break;

        case 'GET_MESSAGES':
            // Popup request semua messages
            sendResponse({ messages: messageLog });
            break;

        case 'CONTENT_SCRIPT_READY':
            // Content script sudah ready
            if (sender.tab) {
                connectedTabs.set(sender.tab.id, { url: sender.tab.url, ready: true });
                console.log('[Background] Content script ready on tab:', sender.tab.id);
            }
            sendResponse({ success: true });
            break;

        default:
            sendResponse({ success: false, error: 'Unknown message type' });
    }

    return true; // Keep message channel open for async response
});

function handleFromContentScript(message, sender) {
    const logEntry = {
        id: Date.now(),
        direction: 'frontend → extension',
        content: message.payload,
        timestamp: new Date().toISOString(),
        tabId: sender.tab?.id
    };

    messageLog.push(logEntry);

    // Notify popup about new message (if open)
    chrome.runtime.sendMessage({
        type: 'NEW_MESSAGE',
        message: logEntry
    }).catch(() => {
        // Popup might not be open, ignore error
    });
}

async function handleFromPopup(message) {
    const logEntry = {
        id: Date.now(),
        direction: 'extension → frontend',
        content: message.payload,
        timestamp: new Date().toISOString()
    };

    messageLog.push(logEntry);

    // Get active tab and send message
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (tab && tab.id) {
            await chrome.tabs.sendMessage(tab.id, {
                type: 'TO_FRONTEND',
                payload: message.payload
            });
            console.log('[Background] Message sent to tab:', tab.id);
        }
    } catch (error) {
        console.error('[Background] Error sending to tab:', error);
    }
}

// Clean up when tab closes
chrome.tabs.onRemoved.addListener((tabId) => {
    connectedTabs.delete(tabId);
});

console.log('[Background] Service worker started');
