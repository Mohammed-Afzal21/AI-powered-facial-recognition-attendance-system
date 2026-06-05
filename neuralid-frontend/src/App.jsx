import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth.jsx'
import { useToastState } from './hooks/useToast'
import { ToastContainer } from './components/UI'
import AppLayout    from './layouts/AppLayout'
import Login        from './pages/Login'
import Dashboard    from './pages/Dashboard'
import Students     from './pages/Students'
import RegisterFace from './pages/RegisterFace'
import LiveScanner  from './pages/LiveScanner'
import Attendance   from './pages/Attendance'
import Analytics    from './pages/Analytics'
import Settings     from './pages/Settings'

function ProtectedRoute({ children }) {
  const { isAuthed, loading } = useAuth()
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg)', flexDirection:'column', gap:16 }}>
      <div style={{ width:44, height:44, border:'2px solid var(--border)', borderTopColor:'var(--cyan)', borderRadius:'50%', animation:'spin .7s linear infinite' }} />
      <div style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--text3)' }}>Initializing NeuralID...</div>
    </div>
  )
  return isAuthed ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { toasts } = useToastState()
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute><AppLayout><Students /></AppLayout></ProtectedRoute>} />
        <Route path="/register" element={<ProtectedRoute><AppLayout><RegisterFace /></AppLayout></ProtectedRoute>} />
        <Route path="/live" element={<ProtectedRoute><AppLayout><LiveScanner /></AppLayout></ProtectedRoute>} />
        <Route path="/attendance" element={<ProtectedRoute><AppLayout><Attendance /></AppLayout></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><AppLayout><Analytics /></AppLayout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><AppLayout><Settings /></AppLayout></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer toasts={toasts} />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
