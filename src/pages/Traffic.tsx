import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, type UserTraffic } from '../api'
import { Pagination } from '../components/Pagination'

const PER_PAGE = 10
type Tab = 'session' | 'total'

export function Traffic() {
  const [searchParams] = useSearchParams()
  const selectedUser = searchParams.get('user')

  const [tab, setTab] = useState<Tab>('session')
  const [page, setPage] = useState(1)
  const [session, setSession] = useState<UserTraffic[]>([])
  const [total, setTotal] = useState<UserTraffic[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setPage(1)
  }, [tab, selectedUser])

  useEffect(() => {
    Promise.all([api.traffic(), api.trafficTotal()])
      .then(([s, t]) => {
        setSession(s.traffic)
        setTotal(t.traffic)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const list = tab === 'session' ? session : total
  const filtered = selectedUser
    ? list.filter((u) => u.common_name === selectedUser)
    : list
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  if (loading) return <div className="text-slate-400">Загрузка...</div>
  if (error) return <div className="rounded-lg bg-red-900/30 p-4 text-red-400">{error}</div>

  return (
    <div className="space-y-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Трафик</h1>
        <div className="flex gap-2 rounded-lg border border-slate-800 p-1">
          <button
            onClick={() => setTab('session')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === 'session' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Сессии
          </button>
          <button
            onClick={() => setTab('total')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === 'total' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Накопленный
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-800/30">
              <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Пользователь</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-slate-400">↓ Получено</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-slate-400">↑ Отправлено</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-slate-400">Всего</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                  Нет данных
                </td>
              </tr>
            ) : (
              paginated.map((u) => (
                <tr key={u.common_name} className="hover:bg-slate-800/30">
                  <td className="px-6 py-4 font-mono text-emerald-400">
                    {u.alias || u.common_name}
                    {u.alias && <span className="ml-2 text-xs text-slate-500">({u.common_name})</span>}
                  </td>
                  <td className="px-6 py-4 text-right font-mono">{String(u.bytes_received)}</td>
                  <td className="px-6 py-4 text-right font-mono">{String(u.bytes_sent)}</td>
                  <td className="px-6 py-4 text-right font-mono text-emerald-400">{String(u.total_bytes)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          page={page}
          totalItems={filtered.length}
          perPage={PER_PAGE}
          onPageChange={setPage}
        />
      </div>
    </div>
  )
}
