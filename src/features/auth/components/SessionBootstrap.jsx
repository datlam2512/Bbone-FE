import { useEffect } from 'react'
import { useAuthStore } from '../stores/auth.store'
import { restoreSession } from '../services/session.service'
import { listenForSessionChanges } from '@/shared/lib/browser-session'

/**
 * Starts session restoration without blocking the app. Public pages render immediately;
 * only routes behind RequireSession wait for the restored user (see SessionGate).
 */
export default function SessionBootstrap({ children }) {
  useEffect(() => {
    void restoreSession()
    return listenForSessionChanges((type) => {
      useAuthStore.getState().clearSession()
      if (type === 'login') void restoreSession(true)
    })
  }, [])
  return children
}
