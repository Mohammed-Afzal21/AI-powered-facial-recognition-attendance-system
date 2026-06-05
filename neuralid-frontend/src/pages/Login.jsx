import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Btn, Alert, Spinner } from '../components/UI'

export default function Login() {
  const [email,    setEmail]   = useState('admin@university.edu')
  const [password, setPassword] = useState('')
  const [loading,  setLoading] = useState(false)
  const [error,    setError]   = useState('')
  const { login } = useAuth()
  const navigate  = useNavigate()

  const handleSubmit = async () => {
    if (!email || !password) { setError('Please enter email and password'); return }
    setLoading(true); setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials. Check email and password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 20% 50%,rgba(0,212,255,.06) 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(155,95,224,.06) 0%,transparent 60%)' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,.03) 1px,transparent 1px)', backgroundSize: '48px 48px' }} />

      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border2)',
        borderRadius: 20, padding: 40, width: '100%', maxWidth: 400,
        position: 'relative', zIndex: 1,
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,var(--cyan),transparent)', borderRadius: '20px 20px 0 0' }} />

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 60, height: 60, border: '2px solid var(--cyan)', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px', fontSize: 28, color: 'var(--cyan)',
            animation: 'glowPulse 3s ease infinite',
          }}>⬡</div>
          <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 1 }}>STUDENT<span style={{ color: 'var(--cyan)' }}> ATTENDANCE</span></div>
          <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', marginTop: 4 }}>AI FACIAL RECOGNITION SYSTEM v2.4</div>
        </div>

        {error && (
          <Alert type="warn">
            <span>⚠</span><span>{error}</span>
          </Alert>
        )}

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' }}>Email Address</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="admin@university.edu"
            style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--cyan3)'}
            onBlur={e  => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' }}>Password</label>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--cyan3)'}
            onBlur={e  => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        <button
          onClick={handleSubmit} disabled={loading}
          style={{
            width: '100%', padding: '12px', borderRadius: 8, fontSize: 14, fontWeight: 600,
            letterSpacing: 1, cursor: loading ? 'not-allowed' : 'pointer',
            background: 'rgba(0,212,255,.15)', color: 'var(--cyan)',
            border: '1px solid rgba(0,212,255,.3)', fontFamily: 'var(--font)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            opacity: loading ? .7 : 1, transition: 'all .2s',
          }}
        >
          {loading && <Spinner size={16} />}
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>
          Secured by AI authentication · v2.4.1
        </div>
      </div>
    </div>
  )
}