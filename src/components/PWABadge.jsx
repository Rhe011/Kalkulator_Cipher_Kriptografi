// src/components/PWABadge.jsx
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useEffect } from 'react'

export default function PWABadge() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  useEffect(() => {
    // auto-hide offline ready after a bit (optional)
    if (offlineReady) {
      const t = setTimeout(() => setOfflineReady(false), 4000)
      return () => clearTimeout(t)
    }
  }, [offlineReady, setOfflineReady])

  if (!offlineReady && !needRefresh) return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="w-[320px] rounded-xl border bg-white p-4 shadow">
        <div className="text-sm text-slate-700">
          {offlineReady ? 'App siap digunakan offline.' : 'Update tersedia. Reload untuk memperbarui.'}
        </div>

        <div className="mt-3 flex justify-end gap-2">
          {needRefresh && (
            <button
              className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
              onClick={() => updateServiceWorker(true)}
            >
              Reload
            </button>
          )}
          <button
            className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-800 hover:bg-slate-200"
            onClick={() => {
              setOfflineReady(false)
              setNeedRefresh(false)
            }}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}