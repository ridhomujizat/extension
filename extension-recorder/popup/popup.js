// Popup UI for CRM Recorder Bridge

document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('root');

    // State
    let status = {
        isDesktopConnected: false,
        currentUser: null,
        recordingStatus: { isRecording: false }
    };

    // Render
    function render() {
        const { isDesktopConnected, currentUser, recordingStatus } = status;

        root.innerHTML = `
      <div class="popup">
        <header class="header">
          <h1>🎥 CRM Recorder</h1>
          <span class="version">v1.0</span>
        </header>

        <div class="status-section">
          <div class="status-item">
            <span class="label">Desktop App</span>
            <span class="status ${isDesktopConnected ? 'connected' : 'disconnected'}">
              <span class="dot"></span>
              ${isDesktopConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          <div class="status-item">
            <span class="label">Recording</span>
            <span class="status ${recordingStatus.isRecording ? 'recording' : 'idle'}">
              <span class="dot"></span>
              ${recordingStatus.isRecording ? 'Active' : 'Idle'}
            </span>
          </div>
        </div>

        ${currentUser ? `
          <div class="user-section">
            <h2>👤 Logged In User</h2>
            <div class="user-info">
              <p><strong>Platform:</strong> ${currentUser.platform || '-'}</p>
              <p><strong>User:</strong> ${currentUser.userName || currentUser.email || '-'}</p>
              <p><strong>Email:</strong> ${currentUser.email || '-'}</p>
            </div>
          </div>
        ` : `
          <div class="no-user">
            <p>No user logged in</p>
            <span class="hint">Login to a CRM to start recording</span>
          </div>
        `}

        ${!isDesktopConnected ? `
          <div class="warning">
            <span>⚠️</span>
            <div>
              <strong>Desktop app not running</strong>
              <p>Start the screen recorder app to enable recording</p>
            </div>
          </div>
        ` : ''}

        <footer class="footer">
          <button id="refreshBtn" class="btn">🔄 Refresh</button>
        </footer>
      </div>
    `;

        document.getElementById('refreshBtn')?.addEventListener('click', loadStatus);
    }

    // Load status from background
    function loadStatus() {
        chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
            if (response) {
                status = response;
                render();
            }
        });
    }

    // Initial load
    loadStatus();
});
