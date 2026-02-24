import { Routes, Route, NavLink } from 'react-router-dom'
import { Stats } from './pages/Stats'
import { Users } from './pages/Users'
import { Traffic } from './pages/Traffic'
import { Connected } from './pages/Connected'
import { Charts } from './pages/Charts'
import { Aliases } from './pages/Aliases'

const nav = [
  { to: '/', label: 'Сводка' },
  { to: '/charts', label: 'Графики' },
  { to: '/users', label: 'Пользователи' },
  { to: '/traffic', label: 'Трафик' },
  { to: '/connected', label: 'Подключения' },
  { to: '/aliases', label: 'Имена устройств' },
]

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="w-52 shrink-0 border-r border-slate-800 bg-slate-900/50">
        <div className="sticky top-0 flex flex-col gap-1 p-4">
          <div className="mb-4 text-sm font-semibold text-slate-500">OpenVPN Stats</div>
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  )
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Stats />} />
        <Route path="/charts" element={<Charts />} />
        <Route path="/users" element={<Users />} />
        <Route path="/traffic" element={<Traffic />} />
        <Route path="/connected" element={<Connected />} />
        <Route path="/aliases" element={<Aliases />} />
      </Routes>
    </Layout>
  )
}
