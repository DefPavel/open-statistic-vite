import { useEffect, useState } from 'react'
import { api, type Alias, type Client } from '../api'

export function Aliases() {
  const [aliases, setAliases] = useState<Alias[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [cn, setCn] = useState('')
  const [addr, setAddr] = useState('')
  const [alias, setAlias] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = () => {
    Promise.all([api.aliases(), api.connected()])
      .then(([a, c]) => {
        setAliases(a.aliases)
        setClients(c.clients)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => load(), [])

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cn.trim() || !alias.trim()) return
    setSaving(true)
    api
      .setAlias(cn.trim(), addr.trim(), alias.trim())
      .then(() => {
        setCn('')
        setAddr('')
        setAlias('')
        load()
      })
      .catch((e) => setError(e.message))
      .finally(() => setSaving(false))
  }

  const handleRemove = (common_name: string, real_address: string) => {
    setSaving(true)
    api
      .setAlias(common_name, real_address, '')
      .then(load)
      .catch((e) => setError(e.message))
      .finally(() => setSaving(false))
  }

  const uniqueUsers = [...new Set(clients.map((c) => c.common_name))]

  if (loading) return <div className="text-slate-400">Загрузка...</div>
  if (error) return <div className="rounded-lg bg-red-900/30 p-4 text-red-400">{error}</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Имена устройств</h1>
      <p className="max-w-xl text-sm text-slate-500">
        Задайте читаемые имена для пользователей и устройств. Если указать только common_name — имя
        применится ко всем подключениям. Если также указать real_address — к конкретному устройству.
      </p>

      <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div>
          <label className="mb-1 block text-xs text-slate-500">Common Name</label>
          <input
            list="users-list"
            value={cn}
            onChange={(e) => setCn(e.target.value)}
            placeholder="user-laptop"
            className="w-44 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-mono text-sm placeholder:text-slate-600"
          />
          <datalist id="users-list">
            {uniqueUsers.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">Real address (опц.)</label>
          <input
            list="addr-list"
            value={addr}
            onChange={(e) => setAddr(e.target.value)}
            placeholder="пусто = все устройства"
            className="w-48 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-mono text-sm placeholder:text-slate-600"
          />
          <datalist id="addr-list">
            {clients.map((c) => (
              <option key={`${c.common_name}-${c.real_address}`} value={c.real_address} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">Читаемое имя</label>
          <input
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            placeholder="Ноутбук Ивана"
            className="w-48 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm placeholder:text-slate-600"
          />
        </div>
        <button
          type="submit"
          disabled={saving || !cn.trim() || !alias.trim()}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
        >
          {saving ? '…' : 'Добавить'}
        </button>
      </form>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50">
        <div className="border-b border-slate-800 px-6 py-3 text-sm font-medium text-slate-500">
          Текущие алиасы
        </div>
        {aliases.length === 0 ? (
          <div className="p-8 text-center text-slate-500">Пока нет алиасов</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {aliases.map((a) => (
              <div
                key={`${a.common_name}-${a.real_address}`}
                className="flex items-center justify-between px-6 py-4"
              >
                <div>
                  <span className="font-mono text-emerald-400">{a.common_name}</span>
                  {a.real_address && (
                    <span className="ml-2 text-sm text-slate-600">{a.real_address}</span>
                  )}
                  <span className="ml-3 text-slate-400">→</span>
                  <span className="ml-3 text-slate-200">{a.alias}</span>
                </div>
                <button
                  onClick={() => handleRemove(a.common_name, a.real_address)}
                  disabled={saving}
                  className="text-sm text-slate-500 hover:text-red-400 disabled:opacity-50"
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
