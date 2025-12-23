import { useState, useEffect } from 'react'
import './App.css'

function App() {
    // Auth state
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [user, setUser] = useState(null)
    const [loginForm, setLoginForm] = useState({ email: '', password: '' })

    // Extension state
    const [extensionReady, setExtensionReady] = useState(false)
    const [desktopConnected, setDesktopConnected] = useState(false)
    const [isRecording, setIsRecording] = useState(false)
    const [logs, setLogs] = useState([])

    // Listen for extension messages
    useEffect(() => {
        const handleMessage = (event) => {
            if (event.source !== window) return

            const { type, payload } = event.data || {}

            switch (type) {
                case 'EXTENSION_READY':
                    setExtensionReady(true)
                    addLog('Extension detected', 'success')
                    // Request status
                    window.postMessage({ type: 'CRM_GET_STATUS' }, '*')
                    break

                case 'CRM_STATUS':
                    if (payload) {
                        setDesktopConnected(payload.isDesktopConnected)
                        setIsRecording(payload.recordingStatus?.isRecording || false)
                    }
                    break

                case 'CRM_LOGIN_RESPONSE':
                    if (payload?.success) {
                        addLog('Login sent to desktop app', 'success')
                        setIsRecording(payload.recording?.isRecording || false)
                        setDesktopConnected(true)
                    } else {
                        addLog(`Desktop app error: ${payload?.error || 'Unknown'}`, 'error')
                    }
                    break

                case 'CRM_LOGOUT_RESPONSE':
                    addLog('Logout sent to desktop app', 'info')
                    setIsRecording(false)
                    break
            }
        }

        window.addEventListener('message', handleMessage)

        // Ping extension
        const pingExtension = () => {
            window.postMessage({ type: 'PING_EXTENSION' }, '*')
        }

        pingExtension()
        const timer = setTimeout(pingExtension, 1000)

        return () => {
            window.removeEventListener('message', handleMessage)
            clearTimeout(timer)
        }
    }, [])

    const addLog = (message, type = 'info') => {
        setLogs(prev => [...prev.slice(-9), {
            id: Date.now(),
            message,
            type,
            time: new Date().toLocaleTimeString()
        }])
    }

    const handleLogin = (e) => {
        e.preventDefault()

        if (!loginForm.email || !loginForm.password) {
            addLog('Please fill all fields', 'error')
            return
        }

        // Simulate login
        const userData = {
            userId: `user-${Date.now()}`,
            userName: loginForm.email.split('@')[0],
            email: loginForm.email,
            platform: 'sample-crm'
        }

        setUser(userData)
        setIsLoggedIn(true)
        addLog(`Logged in as ${userData.email}`, 'success')

        // Notify extension about login
        window.postMessage({
            type: 'CRM_LOGIN',
            payload: userData
        }, '*')

        addLog('Sending login event to extension...', 'info')
    }

    const handleLogout = () => {
        // Notify extension about logout
        window.postMessage({
            type: 'CRM_LOGOUT',
            payload: { userId: user?.userId, platform: 'sample-crm' }
        }, '*')

        setIsLoggedIn(false)
        setUser(null)
        setLoginForm({ email: '', password: '' })
        addLog('Logged out', 'info')
    }

    const refreshStatus = () => {
        window.postMessage({ type: 'CRM_GET_STATUS' }, '*')
        addLog('Refreshing status...', 'info')
    }

    return (
        <div className="app">
            <div className="bg-pattern"></div>

            <div className="container">
                {/* Header */}
                <header className="header">
                    <div className="brand">
                        <span className="logo">📞</span>
                        <div>
                            <h1>Sample CRM</h1>
                            <p>Agent Portal</p>
                        </div>
                    </div>

                    <div className="status-badges">
                        <div className={`badge ${extensionReady ? 'success' : 'warning'}`}>
                            <span className="dot"></span>
                            Extension: {extensionReady ? 'Ready' : 'Not Found'}
                        </div>
                        <div className={`badge ${desktopConnected ? 'success' : 'error'}`}>
                            <span className="dot"></span>
                            Desktop: {desktopConnected ? 'Connected' : 'Offline'}
                        </div>
                        {isRecording && (
                            <div className="badge recording">
                                <span className="dot"></span>
                                Recording
                            </div>
                        )}
                    </div>
                </header>

                <main className="main">
                    {/* Login/Dashboard Card */}
                    <div className="card main-card">
                        {!isLoggedIn ? (
                            <>
                                <div className="card-header">
                                    <h2>🔐 Agent Login</h2>
                                    <p>Login to start your session</p>
                                </div>

                                <form onSubmit={handleLogin} className="login-form">
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            value={loginForm.email}
                                            onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                                            placeholder="agent@company.com"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Password</label>
                                        <input
                                            type="password"
                                            value={loginForm.password}
                                            onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                                            placeholder="••••••••"
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary">
                                        Login & Start Recording
                                    </button>
                                </form>

                                {!extensionReady && (
                                    <div className="alert warning">
                                        <span>⚠️</span>
                                        <div>
                                            <strong>Extension not detected</strong>
                                            <p>Install the CRM Recorder Bridge extension to enable auto-recording</p>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                <div className="card-header">
                                    <h2>👋 Welcome, {user?.userName}</h2>
                                    <p>{user?.email}</p>
                                </div>

                                <div className="dashboard">
                                    <div className="stat-card">
                                        <span className="stat-icon">📊</span>
                                        <div>
                                            <span className="stat-value">12</span>
                                            <span className="stat-label">Tickets Today</span>
                                        </div>
                                    </div>

                                    <div className="stat-card">
                                        <span className="stat-icon">⏱️</span>
                                        <div>
                                            <span className="stat-value">2h 15m</span>
                                            <span className="stat-label">Session Time</span>
                                        </div>
                                    </div>

                                    <div className="stat-card">
                                        <span className="stat-icon">📹</span>
                                        <div>
                                            <span className={`stat-value ${isRecording ? 'recording-text' : ''}`}>
                                                {isRecording ? 'Active' : 'Stopped'}
                                            </span>
                                            <span className="stat-label">Recording</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="actions">
                                    <button onClick={refreshStatus} className="btn btn-secondary">
                                        🔄 Refresh Status
                                    </button>
                                    <button onClick={handleLogout} className="btn btn-danger">
                                        Logout & Stop Recording
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Logs Card */}
                    <div className="card logs-card">
                        <div className="card-header">
                            <h2>📋 Event Log</h2>
                            <button onClick={() => setLogs([])} className="btn-text">Clear</button>
                        </div>

                        <div className="logs">
                            {logs.length === 0 ? (
                                <p className="empty">No events yet</p>
                            ) : (
                                logs.map(log => (
                                    <div key={log.id} className={`log-item ${log.type}`}>
                                        <span className="log-time">{log.time}</span>
                                        <span className="log-message">{log.message}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </main>

                <footer className="footer">
                    <p>Sample CRM Portal • Extension Integration Demo</p>
                </footer>
            </div>
        </div>
    )
}

export default App
