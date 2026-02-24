import { useEffect, useState } from 'react'
import { api, type Client } from '../api'
import { Pagination } from '../components/Pagination'

const PER_PAGE = 10

function formatBytes(b: number): string {
  if (b < 1024) return b + ' B'
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB'
  return (b / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatDate(s: string): string {
  try {
    const d = new Date(s)
    return d.toLocaleString('ru-RU')
  } catch {
    return s
  }
}

export function Connected() {
  const [page, setPage] = useState(1)
  const [clients, setClients] = useState<Client[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const paginated = clients.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  useEffect(() => {
    api
      .connected()
      .then((r) => setClients(r.clients))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-slate-400">Загрузка...</div>
  if (error) return <div className="rounded-lg bg-red-900/30 p-4 text-red-400">{error}</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Подключённые</h1>
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
        {paginated.length === 0 ? (
          <div className="p-12 text-center text-slate-500">Нет активных подключений</div>
        ) : (
          <>
            <div className="divide-y divide-slate-800">
              {paginated.map((c) => (
              <div
                key={`${c.common_name}-${c.real_address}`}
                className="flex flex-col gap-2 p-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="font-mono font-medium text-emerald-400">
                    {c.alias || c.common_name}
                    {c.alias && (
                      <span className="ml-2 text-xs font-normal text-slate-500">({c.common_name})</span>
                    )}
                  </div>
                  <div className="text-sm text-slate-500">
                    {c.real_address}
                    {c.virtual_address && ` → ${c.virtual_address}`}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    С {formatDate(c.connected_since)}
                  </div>
                </div>
                <div className="flex gap-6 text-sm">
                  <span title="Получено">{formatBytes(c.bytes_received)} ↓</span>
                  <span title="Отправлено">{formatBytes(c.bytes_sent)} ↑</span>
                </div>
              </div>
              ))}
            </div>
            <Pagination
              page={page}
              totalItems={clients.length}
              perPage={PER_PAGE}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  )
}
