import { expect, test, vi } from 'vitest'
import {
  fetchAuthUser,
  isCloudConfigured,
  parseAuthCallbackHash,
  pullCloudSave,
  pushCloudSave,
  requestMagicLink,
  type CloudConfig,
  type CloudSession,
} from './cloud'
import { startBinondo } from './binondo'
import { startIntramuros } from './intramuros'
import { startTondo } from './tondo'
import { createEnvelope, detectConflict } from './storage'
import { start } from './investigation'

const cfg: CloudConfig = { url: 'https://demo.supabase.co', anonKey: 'anon-test-key' }
const session: CloudSession = {
  accessToken: 'tok-123',
  userId: 'user-abc',
  email: 'detective@example.com',
}

test('unconfigured cloud mode reports cleanly without throwing', async () => {
  expect(isCloudConfigured(null)).toBe(false)
  expect(isCloudConfigured(cfg)).toBe(true)
  expect((await requestMagicLink('det@example.com', null)).ok).toBe(false)
  expect((await pullCloudSave(session, null)).ok).toBe(false)
  expect((await pushCloudSave(session, createEnvelope(start('Cruz')), null)).ok).toBe(false)
})

test('magic link validation, auth callback parsing, pull and push work against REST endpoints', async () => {
  expect((await requestMagicLink('invalid-email', cfg)).ok).toBe(false)

  const okFetch = vi.fn(async () => new Response('{}', { status: 200 })) as unknown as typeof fetch
  const otp = await requestMagicLink('det@example.com', cfg, okFetch)
  expect(otp.ok).toBe(true)

  const parsed = parseAuthCallbackHash('#access_token=abc999&expires_in=3600&token_type=bearer')
  expect(parsed).toEqual({ accessToken: 'abc999', expiresIn: 3600 })
  expect(parseAuthCallbackHash('#other=1')).toBeNull()

  const userFetch = vi.fn(
    async () => new Response(JSON.stringify({ id: 'u1', email: 'det@example.com' }), { status: 200 }),
  ) as unknown as typeof fetch
  const user = await fetchAuthUser('abc999', 3600, cfg, userFetch)
  expect(user?.userId).toBe('u1')

  const env = createEnvelope(start('Ramos', 'det-2'), 4)
  const pullFetch = vi.fn(
    async () =>
      new Response(
        JSON.stringify([
          {
            payload: env.file,
            revision: env.revision,
            content_version: env.contentVersion,
            updated_at: env.updatedAt,
          },
        ]),
        { status: 200 },
      ),
  ) as unknown as typeof fetch
  const pulled = await pullCloudSave(session, cfg, pullFetch)
  expect(pulled.ok).toBe(true)
  expect(pulled.envelope).toEqual(env)

  const pushed = await pushCloudSave(session, env, cfg, okFetch)
  expect(pushed.ok).toBe(true)
})

test('network failures degrade safely without corrupting state', async () => {
  const failingFetch = vi.fn(async () => {
    throw new Error('offline')
  }) as unknown as typeof fetch
  expect((await pullCloudSave(session, cfg, failingFetch)).ok).toBe(false)
  expect((await pushCloudSave(session, createEnvelope(start('Cruz')), cfg, failingFetch)).ok).toBe(
    false,
  )
})

test('Season 01 multi-case bundle round-trips Cases 02-04 & ribbons with zero false conflicts and flags 401 expiry', async () => {
  const q = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
  const fullEnv = createEnvelope(start('Ramos', 'det-2'), 5, {
    case2: startBinondo('Ramos', q, 'det-2'),
    case3: startIntramuros('Ramos', q, 'det-2'),
    case4: startTondo('Ramos', q, 'det-2'),
    challenges: { 'quiapo:terminal': ['clean-sweep', 'no-hints'] },
  })

  let savedRow: Record<string, unknown> | null = null
  const pushFetch = vi.fn(async (_url: string, init?: RequestInit) => {
    savedRow = JSON.parse(String(init?.body)) as Record<string, unknown>
    return new Response('{}', { status: 200 })
  }) as unknown as typeof fetch

  const pushed = await pushCloudSave(session, fullEnv, cfg, pushFetch)
  expect(pushed.ok).toBe(true)
  expect(savedRow).not.toBeNull()

  const pullFetch = vi.fn(async () => new Response(JSON.stringify([savedRow]), { status: 200 })) as unknown as typeof fetch
  const pulled = await pullCloudSave(session, cfg, pullFetch)
  expect(pulled.ok).toBe(true)
  expect(pulled.envelope).not.toBeNull()
  expect(detectConflict(fullEnv, pulled.envelope!)).toBe(false)
  expect(pulled.envelope?.case4?.name).toBe('Ramos')
  expect(pulled.envelope?.challenges).toEqual({ 'quiapo:terminal': ['clean-sweep', 'no-hints'] })

  const unauthFetch = vi.fn(async () => new Response('{}', { status: 401 })) as unknown as typeof fetch
  const unauth = await pullCloudSave(session, cfg, unauthFetch)
  expect(unauth.ok).toBe(false)
  expect(unauth.unauthorized).toBe(true)
})
