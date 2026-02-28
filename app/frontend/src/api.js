const BASE = 'http://localhost:8000'

export async function checkHealth() {
  const r = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(4000) })
  return r.ok
}

export async function askQuestion(query) {
  const r = await fetch(`${BASE}/api/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
  const data = await r.json()
  if (!r.ok) throw new Error(data.detail || 'Request failed')
  return data
}

export async function ingestPDF(file) {
  const form = new FormData()
  form.append('file', file)
  const r = await fetch(`${BASE}/api/ingest/pdf`, { method: 'POST', body: form })
  const data = await r.json()
  if (!r.ok) throw new Error(data.detail || 'Upload failed')
  return data
}

export async function ingestYoutube(url) {
  const r = await fetch(`${BASE}/api/ingest/youtube?url=${encodeURIComponent(url)}`, { method: 'POST' })
  const data = await r.json()
  if (!r.ok) throw new Error(data.detail || 'Ingestion failed')
  return data
}
