// Content Script - Detects login events from web pages
// Works with multiple CRM platforms

(function () {
    console.log('[Content Script] Loaded on:', window.location.href);

    // ============================================
    // Platform Detection
    // ============================================

    function detectPlatform() {
        const hostname = window.location.hostname;

        if (hostname.includes('zendesk.com')) return 'zendesk';
        if (hostname.includes('salesforce.com') || hostname.includes('force.com')) return 'salesforce';
        if (hostname.includes('localhost')) return 'local-crm';

        return 'unknown';
    }

    const platform = detectPlatform();
    console.log('[Content Script] Platform detected:', platform);

    // ============================================
    // Message Handling from Web Page
    // ============================================

    window.addEventListener('message', (event) => {
        if (event.source !== window) return;

        const { type, payload } = event.data || {};

        // Handle login event from web page
        if (type === 'CRM_LOGIN') {
            console.log('[Content Script] Login event received:', payload);

            chrome.runtime.sendMessage({
                type: 'LOGIN',
                payload: {
                    platform: payload.platform || platform,
                    userId: payload.userId,
                    userName: payload.userName,
                    email: payload.email,
                    url: window.location.href,
                    metadata: payload.metadata || {}
                }
            }, (response) => {
                console.log('[Content Script] Login response:', response);

                // Notify web page about result
                window.postMessage({
                    type: 'CRM_LOGIN_RESPONSE',
                    payload: response
                }, '*');
            });
        }

        // Handle logout event from web page
        if (type === 'CRM_LOGOUT') {
            console.log('[Content Script] Logout event received:', payload);

            chrome.runtime.sendMessage({
                type: 'LOGOUT',
                payload: {
                    platform: payload.platform || platform,
                    userId: payload.userId,
                    url: window.location.href
                }
            }, (response) => {
                console.log('[Content Script] Logout response:', response);

                window.postMessage({
                    type: 'CRM_LOGOUT_RESPONSE',
                    payload: response
                }, '*');
            });
        }

        // Handle status check from web page
        if (type === 'CRM_GET_STATUS') {
            chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
                window.postMessage({
                    type: 'CRM_STATUS',
                    payload: response
                }, '*');
            });
        }

        // Ping from page to check if extension is installed
        if (type === 'PING_EXTENSION') {
            window.postMessage({
                type: 'EXTENSION_READY',
                payload: {
                    version: '1.0.0',
                    platform: platform
                }
            }, '*');
        }
    });

    // ============================================
    // Status Updates from Background
    // ============================================

    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'STATUS_UPDATE') {
            window.postMessage({
                type: 'CRM_STATUS',
                payload: message.payload
            }, '*');
        }
        sendResponse({ received: true });
    });

    // ============================================
    // Initialize
    // ============================================

    // Notify page that extension is ready
    function broadcastReady() {
        window.postMessage({
            type: 'EXTENSION_READY',
            payload: {
                version: '1.0.0',
                platform: platform
            }
        }, '*');
    }

    // Broadcast on load and after delays for SPAs
    broadcastReady();
    setTimeout(broadcastReady, 500);
    setTimeout(broadcastReady, 1500);

    console.log('[Content Script] Ready');
})();
