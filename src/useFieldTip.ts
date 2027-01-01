import { useState } from 'react'

const STORAGE_KEY = 'manila-field-tip-dismissed'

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
