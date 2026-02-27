const API_BASE = import.meta.env.VITE_API_URL || '/api'
const API_KEY = import.meta.env.VITE_API_KEY || ''

function headers(): HeadersInit {
  const h: HeadersInit = { 'Content-Type': 'application/json' }
  if (API_KEY) {
    h['X-API-Key'] = API_KEY
  }
  return h
}

async function fetchApi<T>(path: string, human = true): Promise<T> {
  const url = `${API_BASE}${path}${human ? '?human=1' : ''}`
  const res = await fetch(url, { headers: headers() })
  if (!res.ok) throw new Error(await res.text().catch(() => res.statusText))
  return res.json()
}

export const api = {
  health: () => fetchApi<{ status: string }>('/health', false),
  stats: () => fetchApi<Stats>('/stats'),
  statsRaw: () => fetchApi<StatsRaw>('/stats', false),
  users: () => fetchApi<{ users: string[] }>('/users', false),
  userTraffic: (name: string) => fetchApi<UserTraffic>('/users/' + encodeURIComponent(name) + '/traffic'),
  userTotal: (name: string) => fetchApi<UserTraffic>('/users/' + encodeURIComponent(name) + '/total'),
  traffic: () => fetchApi<{ traffic: UserTraffic[] }>('/traffic'),
  trafficTotal: () => fetchApi<{ traffic: UserTraffic[] }>('/traffic/total'),
  trafficRaw: () => fetchApi<{ traffic: UserTraffic[] }>('/traffic', false),
  trafficTotalRaw: () => fetchApi<{ traffic: UserTraffic[] }>('/traffic/total', false),
  trafficDailyRaw: () => fetchApi<{ days: DailyTrafficPoint[] }>('/traffic/daily', false),
  connected: () => fetchApi<{ clients: Client[] }>('/connected', false),
  aliases: () => fetchApi<{ aliases: Alias[] }>('/aliases', false),
  setAlias: (common_name: string, real_address: string, alias: string) =>
    fetch(API_BASE + '/aliases', {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({ common_name, real_address, alias }),
    }).then((r) => {
      if (!r.ok) throw new Error(r.statusText)
      return r.json()
    }),
}

export type StatsRaw = {
  connected_count?: number
  total_users?: number
  session_bytes_received?: number
  session_bytes_sent?: number
  total_bytes_received?: number
  total_bytes_sent?: number
}

export type Stats = {
  connected_count: number
  total_users: number
  session_bytes_received?: string
  session_bytes_sent?: string
  session_bytes_total?: string
  total_bytes_received?: string
  total_bytes_sent?: string
  total_bytes_all?: string
}

export type DailyTrafficPoint = {
  day: string
  bytes_received: number
  bytes_sent: number
  total_bytes: number
}

export type UserTraffic = {
  common_name: string
  alias?: string
  bytes_received: number | string
  bytes_sent: number | string
  total_bytes: number | string
}

export type Client = {
  common_name: string
  alias?: string
  real_address: string
  virtual_address?: string
  bytes_received: number
  bytes_sent: number
  connected_since: string
}

export type Alias = {
  common_name: string
  real_address: string
  alias: string
}
