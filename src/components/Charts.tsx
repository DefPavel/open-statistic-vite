import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#6366f1', '#ec4899']

function formatBytesTooltip(value: number): string {
  if (value >= 1024 * 1024 * 1024) return (value / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
  if (value >= 1024 * 1024) return (value / (1024 * 1024)).toFixed(1) + ' MB'
  if (value >= 1024) return (value / 1024).toFixed(1) + ' KB'
  return value + ' B'
}

export function TrafficPieChart({ received, sent }: { received: number; sent: number }) {
  const data = [
    { name: '↓ Получено', value: received, color: COLORS[1] },
    { name: '↑ Отправлено', value: sent, color: COLORS[2] },
  ].filter((d) => d.value > 0)

  if (data.length === 0) return null

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={data[i].color} stroke="rgb(30 41 59)" strokeWidth={1} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgb(15 23 42)',
            border: '1px solid rgb(51 65 85)',
            borderRadius: '8px',
          }}
          formatter={(v: number) => formatBytesTooltip(v)}
        />
        <Legend
          wrapperStyle={{ fontSize: '12px' }}
          formatter={(value: any, entry: { payload: { value: any } }) => (
            <span className="text-slate-400">
              {value}: {formatBytesTooltip(entry.payload?.value ?? 0)}
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ConnectedBarChart({ clients }: { clients: { common_name: string; alias?: string; bytes_received: number; bytes_sent: number }[] }) {
  if (clients.length === 0) return null

  const chartData = clients.slice(0, 10).map((c) => ({
    name: (c.alias || c.common_name).slice(0, 14),
    value: c.bytes_received + c.bytes_sent,
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(51 65 85)" />
        <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
        <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v: number) => formatBytesTooltip(v)} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgb(15 23 42)',
            border: '1px solid rgb(51 65 85)',
            borderRadius: '8px',
          }}
          formatter={(v: number) => formatBytesTooltip(v)}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function UsersBarChart({
  data,
  dataKey = 'total_bytes',
  nameKey = 'common_name',
}: {
  data: { common_name: string; [k: string]: number | string }[]
  dataKey?: string
  nameKey?: string
}) {
  if (data.length === 0) return null

  const chartData = data.slice(0, 10).map((d) => {
    const raw = d[dataKey]
    const value = typeof raw === 'number' ? raw : typeof raw === 'string' ? parseInt(raw, 10) || 0 : 0
    const label = d.alias || d[nameKey]
    return { name: String(label || '').slice(0, 14), value }
  })

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(51 65 85)" />
        <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
        <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v: number) => formatBytesTooltip(v)} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgb(15 23 42)',
            border: '1px solid rgb(51 65 85)',
            borderRadius: '8px',
          }}
          formatter={(v: number) => formatBytesTooltip(v)}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function DailyTrafficChart({
  data,
}: {
  data: { day: string; bytes_received: number; bytes_sent: number; total_bytes: number }[]
}) {
  if (data.length === 0) return null

  const chartData = [...data]
    .map((d) => ({
      day: d.day,
      total: d.total_bytes,
    }))
    .reverse()

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(51 65 85)" />
        <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
        <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v: number) => formatBytesTooltip(v)} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgb(15 23 42)',
            border: '1px solid rgb(51 65 85)',
            borderRadius: '8px',
          }}
          formatter={(v: number) => formatBytesTooltip(v)}
        />
        <Bar dataKey="total" radius={[4, 4, 0, 0]}>
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
