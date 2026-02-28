import { useRef, useState } from 'react'
import styles from './ChatInput.module.css'

export default function ChatInput({ onSend, disabled }) {
  const [value, setValue] = useState('')
  const ref = useRef()

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function submit() {
    const q = value.trim()
    if (!q || disabled) return
    onSend(q)
    setValue('')
    ref.current.style.height = 'auto'
  }

  function handleInput(e) {
    setValue(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.inner}>
        <div className={`${styles.box} ${disabled ? styles.boxDisabled : ''}`}>
          <textarea
            ref={ref}
            className={styles.input}
            placeholder="Ask anything about your documents…"
            rows={1}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKey}
            disabled={disabled}
          />
          <button className={styles.send} onClick={submit} disabled={!value.trim() || disabled}>
            <SendIcon />
          </button>
        </div>
        <p className={styles.hint}>↵ to send · Shift+↵ for newline</p>
      </div>
    </div>
  )
}

const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
)
