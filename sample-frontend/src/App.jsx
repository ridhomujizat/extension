import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
    const [extensionConnected, setExtensionConnected] = useState(false)
    const [extensionVersion, setExtensionVersion] = useState(null)
    const [messages, setMessages] = useState([])
    const [inputValue, setInputValue] = useState('')
    const messagesEndRef = useRef(null)

    // Listen for messages from extension
    useEffect(() => {
        const handleMessage = (event) => {
            // Only accept messages from our window
            if (event.source !== window) return

            const { type, payload } = event.data || {}

            switch (type) {
                case 'EXTENSION_READY':
                    console.log('[Frontend] Extension connected:', payload)
                    setExtensionConnected(true)
                    setExtensionVersion(payload?.version)
                    // Only add system message if not already connected
                    if (!extensionConnected) {
                        addMessage('system', `Extension connected (v${payload?.version})`)
                    }
                    break

                case 'FROM_EXTENSION':
                    console.log('[Frontend] Message from extension:', payload)
                    addMessage('received', payload)
                    break
            }
        }

        window.addEventListener('message', handleMessage)

        // Ping extension to check if it's available
        // This helps when extension was already loaded before React
        const pingExtension = () => {
            window.postMessage({ type: 'PING_EXTENSION' }, '*')
            console.log('[Frontend] Pinging extension...')
        }

        // Ping immediately and a few times with delay
        pingExtension()
        const timers = [
            setTimeout(pingExtension, 500),
            setTimeout(pingExtension, 1000),
            setTimeout(pingExtension, 2000)
        ]

        return () => {
            window.removeEventListener('message', handleMessage)
            timers.forEach(clearTimeout)
        }
    }, [])

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const addMessage = (type, content) => {
        setMessages(prev => [...prev, {
            id: Date.now(),
            type,
            content,
            timestamp: new Date().toISOString()
        }])
    }

    const sendMessage = () => {
        if (!inputValue.trim()) return

        // Send message to extension via postMessage
        window.postMessage({
            type: 'FROM_FRONTEND',
            payload: inputValue.trim()
        }, '*')

        addMessage('sent', inputValue.trim())
        setInputValue('')
        console.log('[Frontend] Message sent to extension:', inputValue)
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') sendMessage()
    }

    const clearMessages = () => {
        setMessages([])
    }

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString()
    }

    return (
        <div className="app">
            {/* Background decoration */}
            <div className="bg-decoration">
                <div className="bg-circle bg-circle-1"></div>
                <div className="bg-circle bg-circle-2"></div>
                <div className="bg-circle bg-circle-3"></div>
            </div>

            <div className="container">
                {/* Header */}
                <header className="header">
                    <div className="header-content">
                        <h1 className="title">
                            <span className="title-icon">⚡</span>
                            Extension Communication
                        </h1>
                        <p className="subtitle">React Frontend Sample</p>
                    </div>
                    <div className={`status ${extensionConnected ? 'connected' : 'disconnected'}`}>
                        <span className="status-dot"></span>
                        <span className="status-text">
                            {extensionConnected ? `Connected v${extensionVersion}` : 'Extension not detected'}
                        </span>
                    </div>
                </header>

                {/* Main Card */}
                <main className="main-card">
                    {/* Info Banner */}
                    {!extensionConnected && (
                        <div className="info-banner">
                            <span className="info-icon">ℹ️</span>
                            <div className="info-content">
                                <strong>Extension not detected</strong>
                                <p>Load the extension in Chrome to enable communication</p>
                            </div>
                        </div>
                    )}

                    {/* Messages Area */}
                    <div className="messages-section">
                        <div className="section-header">
                            <h2>💬 Messages</h2>
                            <button className="clear-btn" onClick={clearMessages}>
                                Clear All
                            </button>
                        </div>

                        <div className="messages-container">
                            {messages.length === 0 ? (
                                <div className="empty-state">
                                    <span className="empty-icon">📭</span>
                                    <p>No messages yet</p>
                                    <span className="empty-hint">Send a message to get started</span>
                                </div>
                            ) : (
                                <div className="messages-list">
                                    {messages.map((msg) => (
                                        <div
                                            key={msg.id}
                                            className={`message message-${msg.type}`}
                                        >
                                            <div className="message-header">
                                                <span className="message-type">
                                                    {msg.type === 'sent' && '📤 Sent to Extension'}
                                                    {msg.type === 'received' && '📥 From Extension'}
                                                    {msg.type === 'system' && '🔔 System'}
                                                </span>
                                                <span className="message-time">{formatTime(msg.timestamp)}</span>
                                            </div>
                                            <p className="message-content">{msg.content}</p>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Input Area */}
                    <div className="input-section">
                        <div className="input-wrapper">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Type a message to send to extension..."
                                className="message-input"
                            />
                            <button
                                className="send-btn"
                                onClick={sendMessage}
                                disabled={!inputValue.trim()}
                            >
                                <span>Send</span>
                                <span className="send-icon">→</span>
                            </button>
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="footer">
                    <p>
                        Built with <span className="heart">❤️</span> React + Vite + Bun
                    </p>
                </footer>
            </div>
        </div>
    )
}

export default App
