import { useState } from 'react'

const STORAGE_KEY = 'manila-field-tip-dismissed'
const PREVIEW_CUE_KEY = 'manila-preview-cue-seen'

export function useFieldTip() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  function dismiss() {
    setDismissed(true)
    try {
      window.localStorage.setItem(STORAGE_KEY, '1')
    } catch {
      /* Ignore storage restrictions. */
    }
  }

  return { tipDismissed: dismissed, dismissTip: dismiss }
}

export function usePreviewCue() {
  const [seen, setSeen] = useState(() => {
    try {
      return window.localStorage.getItem(PREVIEW_CUE_KEY) === '1'
    } catch {
      return false
    }
  })

  function markSeen() {
    if (seen) return
    setSeen(true)
    try {
      window.localStorage.setItem(PREVIEW_CUE_KEY, '1')
    } catch {
      /* Ignore storage restrictions. */
    }
  }

  return { previewSeen: seen, markPreviewSeen: markSeen }
}
