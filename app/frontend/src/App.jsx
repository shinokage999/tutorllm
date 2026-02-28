import { useState, useEffect, useCallback, useRef } from 'react'
import Sidebar   from './components/Sidebar.jsx'
import ChatArea  from './components/ChatArea.jsx'
import ChatInput from './components/ChatInput.jsx'
import Toast     from './components/Toast.jsx'
import { checkHealth, askQuestion } from './api.js'
import styles from './App.module.css'

export default function App() {
  const [messages, setMessages] = useState([])
  const [sources,  setSources]  = useState([])
  const [loading,  setLoading]  = useState(false)
  const [online,   setOnline]   = useState(false)
  const [toast,    setToast]    = useState(null)
  const toastTimer = useRef()

  // ── Health polling ──
  useEffect(() => {
    async function poll() {
      try { setOnline(await checkHealth()) }
      catch { setOnline(false) }
    }
    poll()
    const id = setInterval(poll, 10000)
    return () => clearInterval(id)
  }, [])

  // ── Toast ──
  const showToast = useCallback((msg, type = 'success') => {
    clearTimeout(toastTimer.current)
    setToast({ msg, type })
    toastTimer.current = setTimeout(() => setToast(null), 3500)
  }, [])

  // ── Send message ──
  async function handleSend(query) {
    setMessages(prev => [...prev, { role: 'user', content: query }])
    setLoading(true)
    try {
      const data = await askQuestion(query)
      setMessages(prev => [...prev, {
        role: 'ai',
        content: data.answer,
        sources: data.sources || [],
      }])
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'ai',
        content: `Error: ${e.message}`,
        sources: [],
      }])
    }
    setLoading(false)
  }

  function handleChip(text) {
    handleSend(text)
  }

  function handleNewChat() {
    setMessages([])
  }

  function handleSourceAdded(source) {
    setSources(prev => [...prev, source])
  }

  return (
    <div className={styles.app}>
      <Sidebar
        sources={sources}
        onSourceAdded={handleSourceAdded}
        onNewChat={handleNewChat}
        online={online}
        toast={showToast}
      />

      <div className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.title}>Ask your <em>documents</em></h1>
          <span className={styles.meta}>{sources.length} source{sources.length !== 1 ? 's' : ''} indexed</span>
        </header>

        <ChatArea
          messages={messages}
          loading={loading}
          onChip={handleChip}
        />

        <ChatInput onSend={handleSend} disabled={loading} />
      </div>

      <Toast toast={toast} />
    </div>
  )
}
