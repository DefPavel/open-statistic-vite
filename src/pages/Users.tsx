import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

export function Users() {
  const [users, setUsers] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .users()
      .then((r) =>
        setUsers((r.users ?? []).filter((n) => n && String(n).trim() && !/^(undefined|null)$/i.test(String(n))))
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-slate-400">Загрузка...</div>
  if (error) return <div className="rounded-lg bg-red-900/30 p-4 text-red-400">{error}</div>

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Пользователи</h1>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50">
        <div className="divide-y divide-slate-800">
          {users.length === 0 ? (
            <div className="p-6 text-center text-slate-500">Нет пользователей</div>
          ) : (
            users.map((name) => (
              <Link
                key={name}
                to={`/traffic?user=${encodeURIComponent(name)}`}
                className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-slate-800/50"
              >
                <span className="font-mono text-emerald-400">{name}</span>
                <span className="text-slate-500">→</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
