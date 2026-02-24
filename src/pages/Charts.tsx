import { useEffect, useState } from 'react'
import { api, type StatsRaw, type UserTraffic, type Client } from '../api'
import { TrafficPieChart, UsersBarChart, ConnectedBarChart } from '../components/Charts'

export function Charts() {
  const [statsRaw, setStatsRaw] = useState<StatsRaw | null>(null)
  const [trafficTotalRaw, setTrafficTotalRaw] = useState<UserTraffic[]>([])
  const [trafficSessionRaw, setTrafficSessionRaw] = useState<UserTraffic[]>([])
  const [connected, setConnected] = useState<Client[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.statsRaw(), api.trafficTotalRaw(), api.trafficRaw(), api.connected()])
      .then(([sr, tr, sess, c]) => {
        setStatsRaw(sr)
        setTrafficTotalRaw(tr.traffic)
        setTrafficSessionRaw(sess.traffic)
        setConnected(c.clients)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-slate-400">Загрузка...</div>
  if (error) return <div className="rounded-lg bg-red-900/30 p-4 text-red-400">{error}</div>

  const hasTotalPie = statsRaw && ((statsRaw.total_bytes_received ?? 0) > 0 || (statsRaw.total_bytes_sent ?? 0) > 0)
  const hasSessionPie = statsRaw && ((statsRaw.session_bytes_received ?? 0) > 0 || (statsRaw.session_bytes_sent ?? 0) > 0)

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Графики</h1>

      {/* Соотношение накопленного трафика ↓/↑ */}
      {hasTotalPie && (
        <section>
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
            Накопленный трафик: соотношение ↓ / ↑
          </h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <TrafficPieChart
              received={statsRaw.total_bytes_received ?? 0}
              sent={statsRaw.total_bytes_sent ?? 0}
            />
          </div>
        </section>
      )}

      {/* Соотношение трафика сессий ↓/↑ */}
      {hasSessionPie && (
        <section>
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
            Трафик активных сессий: соотношение ↓ / ↑
          </h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <TrafficPieChart
              received={statsRaw.session_bytes_received ?? 0}
              sent={statsRaw.session_bytes_sent ?? 0}
            />
          </div>
        </section>
      )}

      {/* Топ пользователей по накопленному трафику */}
      {trafficTotalRaw.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
            Накопленный трафик по пользователям
          </h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <UsersBarChart data={trafficTotalRaw} dataKey="total_bytes" />
          </div>
        </section>
      )}

      {/* Трафик сессий по пользователям */}
      {trafficSessionRaw.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
            Трафик сессий по пользователям
          </h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <UsersBarChart data={trafficSessionRaw} dataKey="total_bytes" />
          </div>
        </section>
      )}

      {/* Трафик подключённых */}
      {connected.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-500">
            Трафик по подключениям
          </h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <ConnectedBarChart clients={connected} />
          </div>
        </section>
      )}

      {!hasTotalPie && !hasSessionPie && trafficTotalRaw.length === 0 && trafficSessionRaw.length === 0 && connected.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-12 text-center text-slate-500">
          Нет данных для отображения графиков
        </div>
      )}
    </div>
  )
}
