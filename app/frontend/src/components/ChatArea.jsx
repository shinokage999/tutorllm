import { useEffect, useRef } from 'react'
import styles from './ChatArea.module.css'

const CHIPS = [
  'Summarize the main points',
  'What are the key concepts?',
  'Explain this simply',
  'What topics are covered?',
]

export default function ChatArea({ messages, loading, onChip }) {
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  return (
    <div className={styles.area}>
      {messages.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyGlyph}>?</div>
          <h2 className={styles.emptyTitle}>Nothing to ask yet</h2>
          <p className={styles.emptySub}>
            Add a PDF or YouTube video in the sidebar,<br />then ask anything about its content.
          </p>
          <div className={styles.chips}>
            {CHIPS.map(c => (
              <button key={c} className={styles.chip} onClick={() => onChip(c)}>{c}</button>
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.messageList}>
          {messages.map((m, i) => (
            <MessageRow key={i} msg={m} />
          ))}
          {loading && <TypingRow />}
          <div ref={bottomRef} />
        </div>
      )}

      {/* keep scroll target even when empty */}
      {messages.length === 0 && <div ref={bottomRef} />}
    </div>
  )
}

function MessageRow({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`${styles.row} ${isUser ? styles.userRow : ''}`}>
      <div className={`${styles.avatar} ${isUser ? styles.userAvatar : styles.aiAvatar}`}>
        {isUser
          ? <UserIcon />
          : <span className={styles.avatarLetter}>T</span>
        }
      </div>
      <div className={styles.content}>
        <p className={styles.roleLabel}>{isUser ? 'You' : 'TutorLLM'}</p>
        <p className={`${styles.text} ${isUser ? styles.userText : ''}`}>
          {msg.content}
        </p>
        {msg.sources?.length > 0 && (
          <div className={styles.sources}>
            {msg.sources.map((s, i) => (
              <span key={i} className={styles.sourceTag} title={s}>
                {s.length > 42 ? '…' + s.slice(-39) : s}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function TypingRow() {
  return (
    <div className={styles.row}>
      <div className={`${styles.avatar} ${styles.aiAvatar}`}>
        <span className={styles.avatarLetter}>T</span>
      </div>
      <div className={styles.content}>
        <p className={styles.roleLabel}>TutorLLM</p>
        <div className={styles.typing}>
          <span /><span /><span />
        </div>
      </div>
    </div>
  )
}

const UserIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)
