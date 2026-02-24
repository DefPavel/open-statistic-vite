import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Stats as StatsType, type UserTraffic, type Client } from '../api'

export function Stats() {
  const [stats, setStats] = useState<StatsType | null>(null)
  const [traffic, setTraffic] = useState<UserTraffic[]>([])
  const [connected, setConnected] = useState<Client[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.stats(), api.trafficTotal(), api.connected()])
      .then(([s, t, c]) => {
        setStats(s)
        setTraffic(t.traffic)
        setConnected(c.clients)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-slate-400">Загрузка...</div>
  if (error) return <div className="rounded-lg bg-red-900/30 p-4 text-red-400">{error}</div>
  if (!stats) return null

  const topTraffic = traffic.slice(0, 5)
  const utilization = stats.total_users > 0
    ? Math.round((stats.connected_count / stats.total_users) * 100)
    : 0

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Сводка</h1>

      {/* Подключения */}
      <section>
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
          Подключения
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="text-sm text-slate-500">Сейчас онлайн</div>
            <div className="mt-1 text-3xl font-bold text-emerald-400">{stats.connected_count}</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${Math.min(utilization, 100)}%` }}
              />
            </div>
            <div className="mt-1 text-xs text-slate-600">
              {utilization}% от {stats.total_users} пользователей
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="text-sm text-slate-500">Всего пользователей</div>
            <div className="mt-1 text-3xl font-bold text-slate-200">{stats.total_users}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="text-sm text-slate-500">Не в сети</div>
            <div className="mt-1 text-3xl font-bold text-slate-500">
              {Math.max(0, stats.total_users - stats.connected_count)}
            </div>
          </div>
        </div>
      </section>

      {/* Текущий трафик сессий */}
      <section>
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
          Трафик активных сессий
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="text-blue-400">↓</span> Получено
            </div>
            <div className="mt-1 text-2xl font-semibold text-blue-400">
              {stats.session_bytes_received ?? '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="text-amber-400">↑</span> Отправлено
            </div>
            <div className="mt-1 text-2xl font-semibold text-amber-400">
              {stats.session_bytes_sent ?? '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="text-sm text-slate-500">Всего</div>
            <div className="mt-1 text-2xl font-semibold text-emerald-400">
              {stats.session_bytes_total ?? '—'}
            </div>
          </div>
        </div>
      </section>

      {/* Накопленный трафик */}
      <section>
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
          Накопленный трафик (всё время)
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="text-sm text-slate-500">↓ Получено</div>
            <div className="mt-1 text-2xl font-semibold text-blue-400">
              {stats.total_bytes_received ?? '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="text-sm text-slate-500">↑ Отправлено</div>
            <div className="mt-1 text-2xl font-semibold text-amber-400">
              {stats.total_bytes_sent ?? '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="text-sm text-slate-500">Всего</div>
            <div className="mt-1 text-2xl font-semibold text-emerald-400">
              {stats.total_bytes_all ?? '—'}
            </div>
          </div>
        </div>
      </section>

      {/* Топ пользователей */}
      {topTraffic.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
            Топ‑5 по накопленному трафику
          </h2>
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
            <div className="divide-y divide-slate-800">
              {topTraffic.map((u, i) => (
                <Link
                  key={u.common_name}
                  to={`/traffic?user=${encodeURIComponent(u.common_name)}`}
                  className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-slate-800/50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-6 text-center text-sm font-bold text-slate-600">
                      {i + 1}
                    </span>
                    <span className="font-mono text-emerald-400">{u.alias || u.common_name}</span>
                  </span>
                  <span className="font-mono text-slate-300">{String(u.total_bytes)}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Подключённые сейчас */}
      {connected.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
            Подключённые сейчас ({connected.length})
          </h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50">
            <div className="divide-y divide-slate-800">
              {connected.slice(0, 5).map((c) => (
                <div
                  key={`${c.common_name}-${c.real_address}`}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div>
                    <span className="font-mono text-emerald-400">{c.alias || c.common_name}</span>
                    <span className="ml-2 text-xs text-slate-600">{c.real_address}</span>
                  </div>
                  <span className="text-sm text-slate-500">
                    {(c.bytes_received / 1024 / 1024).toFixed(1)}↓ / {(c.bytes_sent / 1024 / 1024).toFixed(1)}↑ MB
                  </span>
                </div>
              ))}
              {connected.length > 5 && (
                <Link
                  to="/connected"
                  className="block px-5 py-3 text-center text-sm text-emerald-500 hover:bg-slate-800/50"
                >
                  Все {connected.length} подключений →
                </Link>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
