// Content Script - Bridge antara webpage dan extension
// Berjalan di context webpage

(function () {
    console.log('[Content Script] Loaded on:', window.location.href);

    // Notify background that content script is ready
    chrome.runtime.sendMessage({ type: 'CONTENT_SCRIPT_READY' });

    // Listen for messages from the webpage (React Frontend)
    window.addEventListener('message', (event) => {
        // Only accept messages from the same window
        if (event.source !== window) return;

        // Check if it's a message for the extension
        if (event.data && event.data.type === 'FROM_FRONTEND') {
            console.log('[Content Script] Received from frontend:', event.data);

            // Forward to background script
            chrome.runtime.sendMessage({
                type: 'FROM_CONTENT_SCRIPT',
                payload: event.data.payload
            }, (response) => {
                console.log('[Content Script] Background response:', response);
            });
        }

        // Handle ping from frontend to check if extension is available
        if (event.data && event.data.type === 'PING_EXTENSION') {
            console.log('[Content Script] Ping received, sending EXTENSION_READY');
            window.postMessage({
                type: 'EXTENSION_READY',
                payload: { version: '1.0.0' }
            }, '*');
        }
    });

    // Listen for messages from the extension (background/popup)
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        console.log('[Content Script] Received from extension:', message);

        if (message.type === 'TO_FRONTEND') {
            // Forward to the webpage
            window.postMessage({
                type: 'FROM_EXTENSION',
                payload: message.payload
            }, '*');

            sendResponse({ success: true });
        }

        return true;
    });

    // Function to broadcast extension ready
    function broadcastReady() {
        window.postMessage({
            type: 'EXTENSION_READY',
            payload: { version: '1.0.0' }
        }, '*');
        console.log('[Content Script] Broadcasted EXTENSION_READY');
    }

    // Broadcast immediately
    broadcastReady();

    // Also broadcast when DOM is ready (for SPAs like React)
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(broadcastReady, 100);
            setTimeout(broadcastReady, 500);
            setTimeout(broadcastReady, 1000);
        });
    } else {
        // DOM already loaded, broadcast with delays for React hydration
        setTimeout(broadcastReady, 100);
        setTimeout(broadcastReady, 500);
        setTimeout(broadcastReady, 1000);
        setTimeout(broadcastReady, 2000);
    }

    console.log('[Content Script] Ready and listening');
})();
