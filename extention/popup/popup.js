// Popup UI - Vanilla JS (simpler for extension popup)
// Note: For actual React, you'd need to bundle it first

document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('root');

    // State
    let messages = [];
    let inputValue = '';

    // Render function
    function render() {
        root.innerHTML = `
      <div class="popup-container">
        <header class="popup-header">
          <h1>🔌 Extension Comm</h1>
          <span class="badge">v1.0</span>
        </header>
        
        <div class="message-section">
          <h2>📨 Messages</h2>
          <div class="message-list" id="messageList">
            ${messages.length === 0
                ? '<p class="empty-state">No messages yet</p>'
                : messages.map(msg => `
                  <div class="message-item ${msg.direction.includes('frontend') ? 'from-frontend' : 'from-extension'}">
                    <span class="direction">${msg.direction}</span>
                    <p class="content">${escapeHtml(msg.content)}</p>
                    <span class="timestamp">${formatTime(msg.timestamp)}</span>
                  </div>
                `).join('')
            }
          </div>
        </div>
        
        <div class="input-section">
          <input 
            type="text" 
            id="messageInput" 
            placeholder="Type a message to send..."
            value="${escapeHtml(inputValue)}"
          />
          <button id="sendBtn" class="send-btn">
            Send →
          </button>
        </div>
        
        <footer class="popup-footer">
          <button id="refreshBtn" class="refresh-btn">🔄 Refresh</button>
          <button id="clearBtn" class="clear-btn">🗑️ Clear</button>
        </footer>
      </div>
    `;

        // Attach event listeners
        document.getElementById('messageInput').addEventListener('input', (e) => {
            inputValue = e.target.value;
        });

        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        document.getElementById('sendBtn').addEventListener('click', sendMessage);
        document.getElementById('refreshBtn').addEventListener('click', loadMessages);
        document.getElementById('clearBtn').addEventListener('click', () => {
            messages = [];
            render();
        });

        // Scroll to bottom
        const list = document.getElementById('messageList');
        list.scrollTop = list.scrollHeight;
    }

    // Send message to frontend
    function sendMessage() {
        if (!inputValue.trim()) return;

        chrome.runtime.sendMessage({
            type: 'FROM_POPUP',
            payload: inputValue.trim()
        }, (response) => {
            console.log('Send response:', response);
            inputValue = '';
            loadMessages();
        });
    }

    // Load messages from background
    function loadMessages() {
        chrome.runtime.sendMessage({ type: 'GET_MESSAGES' }, (response) => {
            if (response && response.messages) {
                messages = response.messages.slice(-20); // Last 20 messages
                render();
            }
        });
    }

    // Listen for new messages
    chrome.runtime.onMessage.addListener((message) => {
        if (message.type === 'NEW_MESSAGE') {
            messages.push(message.message);
            render();
        }
    });

    // Helpers
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatTime(timestamp) {
        return new Date(timestamp).toLocaleTimeString();
    }

    // Initial load
    loadMessages();
});
