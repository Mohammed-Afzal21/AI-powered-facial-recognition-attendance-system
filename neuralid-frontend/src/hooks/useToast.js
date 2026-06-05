import { useState, useCallback } from 'react'

let _show = null
export const toast = {
  success: (msg) => _show?.(msg, 'success'),
  error:   (msg) => _show?.(msg, 'error'),
  info:    (msg) => _show?.(msg, 'info'),
  warn:    (msg) => _show?.(msg, 'warn'),
}

export function useToastState() {
  const [toasts, setToasts] = useState([])

  const show = useCallback((message, type = 'info') => {
    const id = Date.now()
    setToasts(p => [...p, { id, message, type }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500)
  }, [])

  _show = show

  return { toasts }
}
