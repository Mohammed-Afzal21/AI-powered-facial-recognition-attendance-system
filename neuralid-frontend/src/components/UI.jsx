import { hexToRgb } from '../utils/helpers'

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ initials, color = '#00d4ff', size = 36 }) {
  return (
    <div style={{
      width: size, height: size,
      borderRadius: size > 32 ? 10 : 8,
      background: `rgba(${hexToRgb(color)},.18)`,
      border: `1px solid rgba(${hexToRgb(color)},.4)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size > 32 ? 14 : 11, fontWeight: 700,
      color, fontFamily: 'var(--mono)', flexShrink: 0,
    }}>{initials}</div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ children, type = 'cyan' }) {
  const map = {
    green:  { bg: 'rgba(0,255,136,.1)',   color: '#00ff88', border: 'rgba(0,255,136,.25)' },
    red:    { bg: 'rgba(239,68,68,.1)',   color: '#ef4444', border: 'rgba(239,68,68,.25)' },
    amber:  { bg: 'rgba(245,158,11,.1)',  color: '#f59e0b', border: 'rgba(245,158,11,.25)' },
    cyan:   { bg: 'rgba(0,212,255,.1)',   color: '#00d4ff', border: 'rgba(0,212,255,.25)' },
    purple: { bg: 'rgba(155,95,224,.1)',  color: '#9b5fe0', border: 'rgba(155,95,224,.25)' },
  }
  const s = map[type] || map.cyan
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 8px', borderRadius: 4,
      fontSize: 11, fontFamily: 'var(--mono)', fontWeight: 600,
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      whiteSpace: 'nowrap',
    }}>{children}</span>
  )
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', size = '', disabled, style, type = 'button' }) {
  const map = {
    primary: { bg: 'rgba(0,212,255,.12)', color: '#00d4ff', border: 'rgba(0,212,255,.3)', hover: 'rgba(0,212,255,.22)' },
    success: { bg: 'rgba(0,255,136,.12)', color: '#00ff88', border: 'rgba(0,255,136,.3)', hover: 'rgba(0,255,136,.22)' },
    danger:  { bg: 'rgba(239,68,68,.12)', color: '#ef4444', border: 'rgba(239,68,68,.3)', hover: 'rgba(239,68,68,.22)' },
    ghost:   { bg: 'transparent',         color: '#9aa3b2', border: '#1e2d45',             hover: '#111827' },
    purple:  { bg: 'rgba(155,95,224,.12)',color: '#9b5fe0', border: 'rgba(155,95,224,.3)', hover: 'rgba(155,95,224,.22)' },
  }
  const s = map[variant] || map.primary
  const pad = size === 'sm' ? '6px 12px' : size === 'icon' ? '8px' : '9px 18px'
  const fz  = size === 'sm' ? 12 : 13
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        padding: pad, borderRadius: 8,
        fontFamily: 'var(--font)', fontSize: fz, fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? .5 : 1,
        transition: 'all .2s',
        background: s.bg, color: s.color,
        border: `1px solid ${s.border}`,
        ...style,
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = s.hover }}
      onMouseLeave={e => { e.currentTarget.style.background = s.bg }}
    >{children}</button>
  )
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: 1, textTransform: 'uppercase' }}>{label}</label>}
      <input
        style={{
          background: 'var(--bg3)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '9px 12px',
          color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13,
          width: '100%', outline: 'none', transition: 'border-color .2s',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--cyan3)'}
        onBlur={e  => e.target.style.borderColor = 'var(--border)'}
        {...props}
      />
    </div>
  )
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ label, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: 1, textTransform: 'uppercase' }}>{label}</label>}
      <select
        style={{
          background: 'var(--bg3)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '9px 28px 9px 12px',
          color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13,
          width: '100%', outline: 'none', appearance: 'none',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%235a6478' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center',
        }}
        {...props}
      >{children}</select>
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style, glow }) {
  return (
    <div style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 12, padding: 20, position: 'relative', overflow: 'hidden',
      boxShadow: glow ? '0 0 30px rgba(0,212,255,.05)' : 'none',
      ...style,
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,rgba(0,212,255,.25),transparent)' }} />
      {children}
    </div>
  )
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <div style={{
      width: size, height: size,
      border: '2px solid var(--border)',
      borderTopColor: 'var(--cyan)',
      borderRadius: '50%',
      animation: 'spin .7s linear infinite',
      flexShrink: 0,
    }} />
  )
}

// ── ConfBar ───────────────────────────────────────────────────────────────────
export function ConfBar({ value }) {
  const color = value > 90 ? 'var(--green)' : value > 75 ? 'var(--amber)' : 'var(--red)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 4, background: 'var(--bg3)', borderRadius: 2 }}>
        <div style={{ width: `${value}%`, height: '100%', borderRadius: 2, background: color, transition: 'width .4s' }} />
      </div>
      <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color, minWidth: 38, textAlign: 'right' }}>{value.toFixed(1)}%</span>
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null
  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)',
        backdropFilter: 'blur(4px)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'fadeIn .2s ease',
      }}
    >
      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border2)',
        borderRadius: 16, padding: 28, width: '90%', maxWidth: 520,
        maxHeight: '90vh', overflowY: 'auto', animation: 'fadeIn .2s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <span style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>{title}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>✕</button>
        </div>
        {children}
        {footer && <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>{footer}</div>}
      </div>
    </div>
  )
}

// ── SearchBar ─────────────────────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      background: 'var(--bg3)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '8px 12px', flex: 1,
    }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, flex: 1 }}
      />
    </div>
  )
}

// ── PageHeader ────────────────────────────────────────────────────────────────
export function PageHeader({ title, sub, children }) {
  return (
    <div style={{ marginBottom: 28, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>{title}</h1>
        {sub && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4, fontFamily: 'var(--mono)' }}>{sub}</p>}
      </div>
      {children && <div style={{ display: 'flex', gap: 10 }}>{children}</div>}
    </div>
  )
}

// ── SectionTitle ──────────────────────────────────────────────────────────────
export function SectionTitle({ children, sub }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 8 }}>{children}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3, fontFamily: 'var(--mono)' }}>{sub}</div>}
    </div>
  )
}

// ── OnlineDot ─────────────────────────────────────────────────────────────────
export function OnlineDot({ active, label }) {
  const color = active ? 'var(--green)' : 'var(--red)'
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontFamily: 'var(--mono)' }}>
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, boxShadow: active ? `0 0 6px ${color}` : 'none', animation: active ? 'pulse 2s infinite' : 'none' }} />
      {label && <span style={{ color }}>{label}</span>}
    </div>
  )
}

// ── ProgressBar ───────────────────────────────────────────────────────────────
export function ProgressBar({ value, color = 'var(--cyan)', height = 6 }) {
  return (
    <div style={{ height, background: 'var(--bg3)', borderRadius: height / 2, overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(value, 100)}%`, height: '100%', borderRadius: height / 2, background: color, transition: 'width .5s ease' }} />
    </div>
  )
}

// ── Toast Container ───────────────────────────────────────────────────────────
export function ToastContainer({ toasts }) {
  const icons = { success: '✓', error: '✗', info: '◈', warn: '⚠' }
  const colors = {
    success: { border: 'rgba(0,255,136,.3)',  color: '#00ff88' },
    error:   { border: 'rgba(239,68,68,.3)',  color: '#ef4444' },
    info:    { border: 'rgba(0,212,255,.3)',  color: '#00d4ff' },
    warn:    { border: 'rgba(245,158,11,.3)', color: '#f59e0b' },
  }
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none' }}>
      {toasts.map(t => {
        const s = colors[t.type] || colors.info
        return (
          <div key={t.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 16px', borderRadius: 10,
            background: 'var(--bg3)', border: `1px solid ${s.border}`,
            color: s.color, fontSize: 13, fontWeight: 500,
            minWidth: 260, animation: 'fadeIn .3s ease',
          }}>
            <span>{icons[t.type]}</span>
            <span style={{ color: 'var(--text)' }}>{t.message}</span>
          </div>
        )
      })}
    </div>
  )
}

// ── Table ─────────────────────────────────────────────────────────────────────
export function Table({ heads, children }) {
  return (
    <div style={{ overflowX: 'auto', marginTop: 12 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {heads.map(h => (
              <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: 1, textTransform: 'uppercase', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function Td({ children, style }) {
  return (
    <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(30,45,69,.5)', fontSize: 13, color: 'var(--text2)', verticalAlign: 'middle', ...style }}>{children}</td>
  )
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
export function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4, background: 'var(--bg3)', borderRadius: 8, padding: 4, marginBottom: 20 }}>
      {tabs.map(t => (
        <button
          key={t}
          onClick={() => onChange(t)}
          style={{
            padding: '7px 16px', borderRadius: 6, fontSize: 13, fontWeight: 500,
            cursor: 'pointer', border: 'none', fontFamily: 'var(--font)',
            background: active === t ? 'var(--bg2)' : 'none',
            color: active === t ? 'var(--text)' : 'var(--text2)',
            boxShadow: active === t ? '0 1px 4px rgba(0,0,0,.4)' : 'none',
            transition: 'all .2s',
          }}
        >{t}</button>
      ))}
    </div>
  )
}

// ── Alert ─────────────────────────────────────────────────────────────────────
export function Alert({ type = 'info', children }) {
  const map = {
    info:    { bg: 'rgba(0,212,255,.08)',  border: 'rgba(0,212,255,.2)',  color: 'var(--cyan)' },
    success: { bg: 'rgba(0,255,136,.08)',  border: 'rgba(0,255,136,.2)',  color: 'var(--green)' },
    warn:    { bg: 'rgba(245,158,11,.08)', border: 'rgba(245,158,11,.2)', color: 'var(--amber)' },
    error:   { bg: 'rgba(239,68,68,.08)',  border: 'rgba(239,68,68,.2)',  color: 'var(--red)' },
  }
  const s = map[type]
  return (
    <div style={{ padding: '12px 16px', borderRadius: 8, fontSize: 13, display: 'flex', alignItems: 'center', gap: 10, background: s.bg, border: `1px solid ${s.border}`, color: s.color, marginBottom: 16 }}>
      {children}
    </div>
  )
}
