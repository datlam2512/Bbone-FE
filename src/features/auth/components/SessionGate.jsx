import { Button } from '@astryxdesign/core/Button'
import AppLoading from '@/shared/components/feedback/AppLoading'
import { useAuthStore } from '../stores/auth.store'
import { restoreSession } from '../services/session.service'

/** Holds protected content until the session restore settles, so guards never redirect too early. */
export default function SessionGate({ children }) {
  const status = useAuthStore((state) => state.status),
    error = useAuthStore((state) => state.restoreError)
  if (['initializing', 'restoring'].includes(status)) return <AppLoading />
  if (status === 'error')
    return (
      <main className="mx-auto max-w-lg space-y-5 px-6 py-24">
        <h1 className="text-xl font-bold">Chưa kết nối được máy chủ</h1>
        <p role="alert" className="text-sm leading-7 text-slate-600">
          {error?.message} Phiên đăng nhập chưa bị xóa. Vui lòng thử lại.
        </p>
        <Button label="Kết nối lại" variant="primary" onClick={() => restoreSession(true)} />
      </main>
    )
  return children
}
