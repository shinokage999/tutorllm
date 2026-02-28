import { useRef, useState } from 'react'
import { ingestPDF, ingestYoutube } from '../api'
import styles from './Sidebar.module.css'

export default function Sidebar({ sources, onSourceAdded, onNewChat, online, toast }) {
  const [pdfOpen, setPdfOpen]   = useState(false)
  const [ytOpen, setYtOpen]     = useState(false)
  const [file, setFile]         = useState(null)
  const [ytUrl, setYtUrl]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef()

  // ── PDF ──
  async function handlePDFSubmit() {
    if (!file) return
    setLoading(true)
    try {
      await ingestPDF(file)
      onSourceAdded({ name: file.name, type: 'pdf' })
      toast('Document indexed successfully.', 'success')
      setPdfOpen(false)
      setFile(null)
    } catch (e) {
      toast(e.message, 'error')
    }
    setLoading(false)
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f?.type === 'application/pdf') setFile(f)
    else toast('Please drop a PDF file.', 'error')
  }

  // ── YouTube ──
  const ytValid = /youtube\.com\/watch|youtu\.be\//.test(ytUrl)

  async function handleYTSubmit() {
    if (!ytValid) return
    setLoading(true)
    try {
      await ingestYoutube(ytUrl)
      const short = ytUrl.replace('https://www.youtube.com/watch?v=', 'yt/').replace('https://youtu.be/', 'yt/')
      onSourceAdded({ name: short, type: 'youtube' })
      toast('Transcript indexed successfully.', 'success')
      setYtOpen(false)
      setYtUrl('')
    } catch (e) {
      toast(e.message, 'error')
    }
    setLoading(false)
  }

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <span className={styles.logoMark}>T</span>
        <span className={styles.logoText}>Tutor<em>LLM</em></span>
      </div>

      <button className={styles.newChat} onClick={onNewChat}>
        <PlusIcon /> New conversation
      </button>

      {/* Ingest buttons */}
      <div className={styles.section}>
        <p className={styles.sectionLabel}>Add knowledge</p>

        <button className={`${styles.ingestBtn} ${styles.pdfBtn}`} onClick={() => setPdfOpen(true)}>
          <span className={styles.ingestIcon}><DocIcon /></span>
          <span>
            <span className={styles.ingestTitle}>Upload PDF</span>
            <span className={styles.ingestSub}>Index a document</span>
          </span>
        </button>

        <button className={`${styles.ingestBtn} ${styles.ytBtn}`} onClick={() => setYtOpen(true)}>
          <span className={styles.ingestIcon}><VideoIcon /></span>
          <span>
            <span className={styles.ingestTitle}>YouTube URL</span>
            <span className={styles.ingestSub}>Index a transcript</span>
          </span>
        </button>
      </div>

      {/* Sources list */}
      <div className={styles.sourcesList}>
        <p className={styles.sectionLabel}>Knowledge base</p>
        {sources.length === 0
          ? <p className={styles.empty}>No sources yet.</p>
          : sources.map((s, i) => (
              <div key={i} className={styles.sourceItem}>
                <span>{s.type === 'pdf' ? '📄' : '▶'}</span>
                <span className={styles.sourceName} title={s.name}>{s.name}</span>
                <span className={styles.sourceBadge}>{s.type === 'pdf' ? 'PDF' : 'YT'}</span>
              </div>
            ))
        }
      </div>

      {/* Status */}
      <div className={styles.statusBar}>
        <span className={`${styles.dot} ${online ? styles.online : styles.offline}`} />
        <span className={styles.statusText}>{online ? 'API connected · 127.0.0.1:8000' : 'API unreachable'}</span>
      </div>

      {/* PDF Modal */}
      {pdfOpen && (
        <Modal title="Upload PDF" sub="Chunks will be embedded and stored in FAISS." onClose={() => { setPdfOpen(false); setFile(null) }}>
          <div
            className={`${styles.dropZone} ${dragging ? styles.dragging : ''}`}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current.click()}
          >
            <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
            <span className={styles.dropIcon}>📄</span>
            <p className={styles.dropText}>{file ? file.name : 'Drop PDF here or click to browse'}</p>
            <p className={styles.dropSub}>PDF only · max 50 MB</p>
          </div>
          {loading && <ProgressBar />}
          <div className={styles.modalActions}>
            <button className={styles.btnCancel} onClick={() => { setPdfOpen(false); setFile(null) }}>Cancel</button>
            <button className={styles.btnPrimary} disabled={!file || loading} onClick={handlePDFSubmit}>
              {loading ? 'Indexing…' : 'Index document'}
            </button>
          </div>
        </Modal>
      )}

      {/* YouTube Modal */}
      {ytOpen && (
        <Modal title="YouTube Transcript" sub="The video transcript will be indexed for retrieval." onClose={() => { setYtOpen(false); setYtUrl('') }}>
          <label className={styles.inputLabel}>Video URL</label>
          <input
            className={styles.modalInput}
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={ytUrl}
            onChange={e => setYtUrl(e.target.value)}
            autoFocus
          />
          {loading && <ProgressBar />}
          <div className={styles.modalActions}>
            <button className={styles.btnCancel} onClick={() => { setYtOpen(false); setYtUrl('') }}>Cancel</button>
            <button className={styles.btnPrimary} disabled={!ytValid || loading} onClick={handleYTSubmit}>
              {loading ? 'Indexing…' : 'Index transcript'}
            </button>
          </div>
        </Modal>
      )}
    </aside>
  )
}

function Modal({ title, sub, onClose, children }) {
  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <p className={styles.modalTitle}>{title}</p>
        <p className={styles.modalSub}>{sub}</p>
        {children}
      </div>
    </div>
  )
}

function ProgressBar() {
  return <div className={styles.progressWrap}><div className={styles.progressBar} /></div>
}

// ── Icons ──
const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const DocIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
  </svg>
)
const VideoIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polygon points="23 7 16 12 23 17 23 7"/>
    <rect x="1" y="5" width="15" height="14" rx="2"/>
  </svg>
)
