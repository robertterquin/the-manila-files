import { useState } from 'react'
import { Cloud, CloudOff, Download, GitMerge, LogOut, Mail, RefreshCw, Upload } from 'lucide-react'
import {
  isCloudConfigured,
  loadCloudSession,
  pullCloudSave,
  pushCloudSave,
  requestMagicLink,
  saveCloudSession,
  type CloudSession,
} from './case/cloud'
import { earnedStars, useCase } from './case/investigation'
import {
  createEnvelope,
  detectConflict,
  mergeSaves,
  parseEnvelope,
  serializeEnvelope,
  type SaveEnvelope,
} from './case/storage'
import { maxMasteryStars } from './case/bonus'

function formatStamp(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString()
}

export function AccountPanel({
  session,
  onSession,
}: {
  session: CloudSession | null
  onSession: (next: CloudSession | null) => void
}) {
  const { file, envelope, replaceEnvelope } = useCase()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [conflict, setConflict] = useState<{
    source: 'cloud' | 'import'
    incoming: SaveEnvelope
  } | null>(null)
  const configured = isCloudConfigured()

  function handleExport() {
    if (!envelope) return
    const blob = new Blob([serializeEnvelope(envelope)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `manila-files-${envelope.file.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
    link.click()
    URL.revokeObjectURL(url)
    setStatus('Save backup exported as JSON.')
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0]
    e.target.value = ''
    if (!picked) return
    const text = await picked.text()
    const incoming = parseEnvelope(text)
    if (!incoming) {
      setStatus('Selected file is not a valid Manila Files save backup.')
      return
    }
    if (envelope && detectConflict(envelope, incoming)) {
      setConflict({ source: 'import', incoming })
      setStatus('Local and imported saves differ. Choose how to resolve them below.')
      return
    }
    replaceEnvelope(incoming)
    setStatus('Save backup restored cleanly.')
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    const res = await requestMagicLink(email)
    setBusy(false)
    setStatus(res.message)
  }

  async function handleCloudSync() {
    const active = session ?? loadCloudSession()
    if (!active) return
    setBusy(true)
    const pulled = await pullCloudSave(active)
    if (!pulled.ok) {
      setBusy(false)
      setStatus(pulled.error ?? 'Unable to sync right now.')
      return
    }
    if (!pulled.envelope && envelope) {
      const pushed = await pushCloudSave(active, envelope)
      setBusy(false)
      setStatus(pushed.ok ? 'Local save backed up to cloud.' : (pushed.error ?? 'Sync failed.'))
      return
    }
    if (pulled.envelope && !envelope) {
      replaceEnvelope(pulled.envelope)
      setBusy(false)
      setStatus('Cloud save restored to this device.')
      return
    }
    if (pulled.envelope && envelope) {
      if (detectConflict(envelope, pulled.envelope)) {
        setBusy(false)
        setConflict({ source: 'cloud', incoming: pulled.envelope })
        setStatus('Cloud and local saves differ. Choose how to resolve them below.')
        return
      }
      setBusy(false)
      setStatus('Local and cloud saves are already in sync.')
      return
    }
    setBusy(false)
    setStatus('No local or cloud save found yet.')
  }

  async function resolveConflict(choice: 'local' | 'incoming' | 'merge') {
    if (!conflict || !envelope) return
    const maxRev = Math.max(envelope.revision, conflict.incoming.revision)
    let resolved: SaveEnvelope
    if (choice === 'local') {
      resolved = createEnvelope(envelope.file, maxRev)
    } else if (choice === 'incoming') {
      resolved = createEnvelope(conflict.incoming.file, maxRev)
    } else {
      resolved = createEnvelope(mergeSaves(envelope.file, conflict.incoming.file), maxRev)
    }
    replaceEnvelope(resolved)
    setConflict(null)
    if (conflict.source === 'cloud' && session) {
      const pushed = await pushCloudSave(session, resolved)
      setStatus(
        pushed.ok
          ? 'Conflict resolved and synced to cloud.'
          : 'Conflict resolved locally; cloud sync will retry later.',
      )
    } else {
      setStatus(
        choice === 'merge'
          ? 'Saves merged keeping highest mastery and progress.'
          : choice === 'incoming'
            ? 'Incoming save applied to this device.'
            : 'Kept current save on this device.',
      )
    }
  }

  return (
    <section className="account-panel" aria-label="Account and save sync">
      {conflict && envelope && (
        <section className="conflict-box" aria-label="Save conflict resolution">
          <div className="label">Save conflict detected</div>
          <p>
            Choose which save to keep, or merge both to preserve the highest mastery stars and all
            unlocked evidence.
          </p>
          <div className="conflict-grid">
            <article className="conflict-card">
              <small className="label">This device (Rev {envelope.revision})</small>
              <strong>Det. {envelope.file.name}</strong>
              <span>
                Mastery: {earnedStars(envelope.file)} / {maxMasteryStars} ★
              </span>
              <span>Status: {envelope.file.closed ? 'Case closed' : 'In progress'}</span>
              <small>{formatStamp(envelope.updatedAt)}</small>
            </article>
            <article className="conflict-card">
              <small className="label">
                {conflict.source === 'cloud' ? 'Cloud save' : 'Imported backup'} (Rev{' '}
                {conflict.incoming.revision})
              </small>
              <strong>Det. {conflict.incoming.file.name}</strong>
              <span>
                Mastery: {earnedStars(conflict.incoming.file)} / {maxMasteryStars} ★
              </span>
              <span>Status: {conflict.incoming.file.closed ? 'Case closed' : 'In progress'}</span>
              <small>{formatStamp(conflict.incoming.updatedAt)}</small>
            </article>
          </div>
          <div className="conflict-actions">
            <button
              type="button"
              className="primary"
              onClick={() => void resolveConflict('merge')}
            >
              <GitMerge size={16} /> Merge highest progress
            </button>
            <button
              type="button"
              className="choice row"
              onClick={() => void resolveConflict('local')}
            >
              Keep this device
            </button>
            <button
              type="button"
              className="choice row"
              onClick={() => void resolveConflict('incoming')}
            >
              Use {conflict.source === 'cloud' ? 'cloud save' : 'imported backup'}
            </button>
          </div>
        </section>
      )}

      <div className="sync-block">
        <div className="label">Local save backup · IndexedDB + JSON</div>
        <p>
          {file && envelope
            ? `Det. ${file.name} · Revision ${envelope.revision} · ${earnedStars(file)} / ${maxMasteryStars} mastery stars saved locally.`
            : 'No local save yet. Start an investigation or import a previous JSON backup.'}
        </p>
        <div className="backup-actions">
          <button type="button" className="choice row" disabled={!envelope} onClick={handleExport}>
            <span>Export save backup (.json)</span>
            <Download size={16} />
          </button>
          <label className="choice row import-label">
            <span>Import save backup (.json)</span>
            <Upload size={16} />
            <input
              type="file"
              accept=".json,application/json"
              aria-label="Import save backup"
              onChange={(e) => void handleImport(e)}
            />
          </label>
        </div>
      </div>

      <div className="sync-block">
        <div className="label">Optional cloud sync · Supabase</div>
        {!configured ? (
          <div className="cloud-note">
            <CloudOff size={18} />
            <div>
              <strong>Guest-only mode active</strong>
              <p>
                Cloud sync is optional and activates automatically when Supabase environment keys
                are configured for a hosted build. Local saves and JSON backups work offline.
              </p>
            </div>
          </div>
        ) : session ? (
          <div className="cloud-signed">
            <p>
              <Cloud size={16} /> Signed in as <strong>{session.email}</strong>
            </p>
            <button
              type="button"
              className="primary"
              disabled={busy}
              onClick={() => void handleCloudSync()}
            >
              <RefreshCw size={16} /> {busy ? 'Syncing…' : 'Sync with cloud'}
            </button>
            <button
              type="button"
              className="quiet"
              onClick={() => {
                saveCloudSession(null)
                onSession(null)
                setStatus('Signed out. Local guest progress remains on this device.')
              }}
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleMagicLink(e)} className="cloud-form">
            <p>Sign in with an email magic link to back up and sync Case 01 across devices.</p>
            <label className="label" htmlFor="sync-email">
              Email address
            </label>
            <input
              id="sync-email"
              type="email"
              required
              autoComplete="email"
              placeholder="detective@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="primary mt-3" disabled={busy}>
              <Mail size={16} /> {busy ? 'Sending…' : 'Send magic sign-in link'}
            </button>
          </form>
        )}
      </div>

      {status && (
        <p className="fine sync-status" role="status">
          {status}
        </p>
      )}
    </section>
  )
}
