import { parseEnvelope, type SaveEnvelope } from './storage'

export type CloudConfig = {
  url: string
  anonKey: string
}

export type CloudSession = {
  accessToken: string
  userId: string
  email: string
  expiresAt?: number
}

const sessionKey = 'manila-files:cloud-session:v1'
const caseId = 'case-01-huling-biyahe'

export function readCloudConfig(): CloudConfig | null {
  const url = (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/$/, '')
  const anonKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
  if (!url || !anonKey) return null
  return { url, anonKey }
}

export function isCloudConfigured(config = readCloudConfig()): boolean {
  return config !== null
}

export function loadCloudSession(): CloudSession | null {
  try {
    const raw = window.localStorage.getItem(sessionKey)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<CloudSession>
    if (!parsed.accessToken || !parsed.userId || !parsed.email) return null
    if (parsed.expiresAt && Date.now() >= parsed.expiresAt) return null
    return {
      accessToken: parsed.accessToken,
      userId: parsed.userId,
      email: parsed.email,
      expiresAt: parsed.expiresAt,
    }
  } catch {
    return null
  }
}

export function saveCloudSession(session: CloudSession | null) {
  try {
    if (session) window.localStorage.setItem(sessionKey, JSON.stringify(session))
    else window.localStorage.removeItem(sessionKey)
  } catch {
    /* Ignore storage restrictions. */
  }
}

export function parseAuthCallbackHash(hash: string): { accessToken: string; expiresIn?: number } | null {
  if (!hash || !hash.includes('access_token=')) return null
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const accessToken = params.get('access_token')
  if (!accessToken) return null
  const exp = Number(params.get('expires_in'))
  return { accessToken, expiresIn: Number.isFinite(exp) && exp > 0 ? exp : undefined }
}

export async function requestMagicLink(
  email: string,
  config = readCloudConfig(),
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; message: string }> {
  if (!config) return { ok: false, message: 'Cloud sync is not configured in this build.' }
  const clean = email.trim().toLowerCase()
  if (!clean.includes('@') || clean.length < 5) {
    return { ok: false, message: 'Enter a valid email address.' }
  }
  try {
    const res = await fetchImpl(`${config.url}/auth/v1/otp`, {
      method: 'POST',
      headers: {
        apikey: config.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: clean,
        create_user: true,
        options: {
          emailRedirectTo: typeof window !== 'undefined' ? window.location.origin + window.location.pathname : undefined,
        },
      }),
    })
    if (!res.ok) return { ok: false, message: 'Could not send sign-in link. Try again shortly.' }
    return { ok: true, message: 'Magic sign-in link sent. Check your inbox on this device.' }
  } catch {
    return { ok: false, message: 'Network unavailable. Guest progress remains saved locally.' }
  }
}

export async function fetchAuthUser(
  accessToken: string,
  expiresIn?: number,
  config = readCloudConfig(),
  fetchImpl: typeof fetch = fetch,
): Promise<CloudSession | null> {
  if (!config) return null
  try {
    const res = await fetchImpl(`${config.url}/auth/v1/user`, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    })
    if (!res.ok) return null
    const data = (await res.json()) as { id?: string; email?: string }
    if (!data.id || !data.email) return null
    return {
      accessToken,
      userId: data.id,
      email: data.email,
      expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : undefined,
    }
  } catch {
    return null
  }
}

export async function pullCloudSave(
  session: CloudSession,
  config = readCloudConfig(),
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; envelope: SaveEnvelope | null; error?: string; unauthorized?: boolean }> {
  if (!config) return { ok: false, envelope: null, error: 'Cloud sync is not configured.' }
  try {
    const query = new URLSearchParams({
      select: 'payload,revision,content_version,updated_at',
      user_id: `eq.${session.userId}`,
      case_id: `eq.${caseId}`,
    })
    const res = await fetchImpl(`${config.url}/rest/v1/case_saves?${query.toString()}`, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
      },
    })
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        envelope: null,
        unauthorized: true,
        error: 'Cloud session expired. Sign in again to sync.',
      }
    }
    if (!res.ok) return { ok: false, envelope: null, error: 'Unable to load cloud save.' }
    const rows = (await res.json()) as Array<{
      payload: unknown
      revision: number
      content_version: string
      updated_at: string
    }>
    if (!rows.length) return { ok: true, envelope: null }
    const row = rows[0]
    const rawPayload =
      row.payload && typeof row.payload === 'object' ? (row.payload as Record<string, unknown>) : null
    const isSeasonBundle =
      rawPayload && 'file' in rawPayload && rawPayload.file && typeof rawPayload.file === 'object'
    const envelope = parseEnvelope(
      JSON.stringify({
        version: 1,
        contentVersion: row.content_version,
        revision: row.revision,
        updatedAt: row.updated_at,
        ...(isSeasonBundle
          ? {
              file: rawPayload.file,
              ...(rawPayload.case2 !== undefined ? { case2: rawPayload.case2 } : {}),
              ...(rawPayload.case3 !== undefined ? { case3: rawPayload.case3 } : {}),
              ...(rawPayload.case4 !== undefined ? { case4: rawPayload.case4 } : {}),
              ...(rawPayload.challenges !== undefined ? { challenges: rawPayload.challenges } : {}),
            }
          : { file: row.payload }),
      }),
    )
    return { ok: true, envelope }
  } catch {
    return { ok: false, envelope: null, error: 'Offline — keeping local guest save.' }
  }
}

export async function pushCloudSave(
  session: CloudSession,
  envelope: SaveEnvelope,
  config = readCloudConfig(),
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; error?: string; unauthorized?: boolean }> {
  if (!config) return { ok: false, error: 'Cloud sync is not configured.' }
  try {
    const seasonPayload = {
      file: envelope.file,
      ...(envelope.case2 ? { case2: envelope.case2 } : {}),
      ...(envelope.case3 ? { case3: envelope.case3 } : {}),
      ...(envelope.case4 ? { case4: envelope.case4 } : {}),
      ...(envelope.challenges && Object.keys(envelope.challenges).length
        ? { challenges: envelope.challenges }
        : {}),
    }
    const res = await fetchImpl(`${config.url}/rest/v1/case_saves?on_conflict=user_id,case_id`, {
      method: 'POST',
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        user_id: session.userId,
        case_id: caseId,
        content_version: envelope.contentVersion,
        revision: envelope.revision,
        payload: seasonPayload,
        updated_at: envelope.updatedAt,
      }),
    })
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        unauthorized: true,
        error: 'Cloud session expired. Sign in again to sync.',
      }
    }
    if (!res.ok) return { ok: false, error: 'Cloud save failed. Local copy is safe.' }
    return { ok: true }
  } catch {
    return { ok: false, error: 'Offline — local save retained for later sync.' }
  }
}
