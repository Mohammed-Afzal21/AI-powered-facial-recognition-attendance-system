import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Icons } from '../components/Icons'

const NAV = [
  { path: '/',           label: 'Dashboard',     icon: 'dashboard' },
  { path: '/students',   label: 'Students',      icon: 'students'  },
  { path: '/register',   label: 'Register Face', icon: 'camera'    },
  { path: '/live',       label: 'Live Scanner',  icon: 'scan',  badge: 'AI' },
  { path: '/attendance', label: 'Attendance',    icon: 'calendar'  },
  { path: '/analytics',  label: 'Analytics',     icon: 'chart'     },
  { path: '/settings',   label: 'Settings',      icon: 'settings'  },
]

function Sidebar({ onLogout }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { admin } = useAuth()
  const [time, setTime] = useState(new Date())

  return (
    <aside style={{
      width: 220, minWidth: 220,
      background: 'var(--bg1)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'relative', overflow: 'hidden', zIndex: 10,
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,var(--cyan),transparent)' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{
          width: 36, height: 36, border: '2px solid var(--cyan)', borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, color: 'var(--cyan)', fontFamily: 'var(--mono)', fontWeight: 700,
          animation: 'glowPulse 3s ease infinite',
        }}>⬡</div>
        <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2 }}>
          STUDENT<span style={{ color: 'var(--cyan)' }}> ATT</span>
        </div>
      </div>

      <div style={{ padding: '16px 12px 8px', fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: 2, textTransform: 'uppercase' }}>Navigation</div>

      {NAV.map(item => {
        const active = pathname === item.path
        const IconComp = Icons[item.icon]
        return (
          <div
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', margin: '2px 8px', borderRadius: 8,
              cursor: 'pointer', transition: 'all .2s',
              color: active ? 'var(--cyan)' : 'var(--text2)',
              background: active ? 'rgba(0,212,255,.1)' : 'transparent',
              border: `1px solid ${active ? 'rgba(0,212,255,.3)' : 'transparent'}`,
              fontSize: 13, fontWeight: 500, position: 'relative',
            }}
          >
            {active && <div style={{ position: 'absolute', left: -8, top: '50%', transform: 'translateY(-50%)', width: 3, height: 20, background: 'var(--cyan)', borderRadius: 2, boxShadow: '0 0 10px var(--cyan)' }} />}
            <span style={{ width: 18, textAlign: 'center', flexShrink: 0 }}>{IconComp && <IconComp />}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge && (
              <span style={{ background: 'var(--cyan)', color: 'var(--bg)', fontSize: 10, fontFamily: 'var(--mono)', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>{item.badge}</span>
            )}
          </div>
        )
      })}

      <div style={{ marginTop: 'auto', padding: 16, borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: 'var(--bg2)', borderRadius: 8, border: '1px solid var(--border)', marginBottom: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,var(--cyan),var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--bg)', flexShrink: 0 }}>
            {admin?.name?.[0] || 'A'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{admin?.name || 'Admin'}</div>
            <div style={{ fontSize: 10, color: 'var(--cyan)', fontFamily: 'var(--mono)' }}>SUPER ADMIN</div>
          </div>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s ease infinite', boxShadow: '0 0 6px var(--green)', flexShrink: 0 }} />
        </div>
        <button
          onClick={onLogout}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            width: '100%', padding: '8px', borderRadius: 8, fontSize: 12,
            background: 'transparent', color: 'var(--text2)',
            border: '1px solid var(--border)', cursor: 'pointer',
            fontFamily: 'var(--font)', fontWeight: 500, transition: 'all .2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg3)'; e.currentTarget.style.color = 'var(--text)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text2)' }}
        >
          <Icons.logout /> Sign Out
        </button>
      </div>
    </aside>
  )
}

function Topbar() {
  const { pathname } = useLocation()
  const [time, setTime] = useState(new Date())

  const titles = {
    '/': 'Dashboard', '/students': 'Student Registry',
    '/register': 'Face Registration', '/live': 'AI Live Scanner',
    '/attendance': 'Attendance Records', '/analytics': 'Analytics',
    '/settings': 'Settings',
  }

  useState(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  })

  return (
    <div style={{
      height: 56, background: 'var(--bg1)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      padding: '0 24px', gap: 16, flexShrink: 0, position: 'relative',
    }}>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,var(--cyan3),transparent)' }} />
      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{titles[pathname] || 'Student Attendance'}</span>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontFamily: 'var(--mono)' }}>
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 6px var(--green)', animation: 'pulse 2s infinite' }} />
        <span style={{ color: 'var(--green)' }}>AI ONLINE</span>
      </div>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text3)' }}>{time.toLocaleTimeString()}</span>
      <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text2)' }}>
        <Icons.cpu style={{ width: 12, height: 12, marginRight: 6 }} />v2.4
      </div>
    </div>
  )
}

export default function AppLayout({ children }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <Sidebar onLogout={handleLogout} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Topbar />
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="fade-in">
          {children}
        </div>
      </div>
    </div>
  )
}