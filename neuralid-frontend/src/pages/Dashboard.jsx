import { useState, useEffect } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { analyticsAPI, attendanceAPI } from '../services/api'
import { Card, Badge, Avatar, ConfBar, ProgressBar, Spinner } from '../components/UI'
import { fmtTime } from '../utils/helpers'

const DEPT_COLORS = { 'Computer Science':'#00d4ff', Electronics:'#9b5fe0', Mechanical:'#f59e0b', Civil:'#f97316', Business:'#00ff88' }

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:8, padding:'10px 14px', fontSize:12, fontFamily:'var(--mono)' }}>
      <div style={{ color:'var(--text)', marginBottom:6, fontWeight:600 }}>{label}</div>
      {payload.map((p,i) => <div key={i} style={{ color:p.color }}>{p.name}: {p.value}{p.name.includes('Rate')?'%':''}</div>)}
    </div>
  )
}

function StatCard({ label, value, icon, color='#00d4ff', changePct }) {
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, padding:20, position:'relative', overflow:'hidden', transition:'transform .3s' }}
      onMouseEnter={e=>e.currentTarget.style.transform='translateY(-2px)'}
      onMouseLeave={e=>e.currentTarget.style.transform='translateY(0)'}
    >
      <div style={{ position:'absolute', bottom:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${color},transparent)`, opacity:.6 }} />
      <div style={{ width:40, height:40, borderRadius:10, background:`rgba(0,0,0,.3)`, border:`1px solid rgba(0,0,0,.2)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, marginBottom:12, color }}>{icon}</div>
      <div style={{ fontSize:28, fontWeight:800, fontFamily:'var(--mono)', letterSpacing:'-1px', color:'var(--text)', marginBottom:4 }}>{value}</div>
      <div style={{ fontSize:12, color:'var(--text2)' }}>{label}</div>
      {changePct !== undefined && (
        <div style={{ fontSize:11, fontFamily:'var(--mono)', marginTop:6, color: changePct >= 0 ? 'var(--green)' : 'var(--red)' }}>
          {changePct >= 0 ? '↑' : '↓'} {Math.abs(changePct)}% vs yesterday
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const [overview,  setOverview]  = useState(null)
  const [weekly,    setWeekly]    = useState([])
  const [monthly,   setMonthly]   = useState([])
  const [deptData,  setDeptData]  = useState([])
  const [recentLog, setRecentLog] = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      analyticsAPI.overview(),
      analyticsAPI.weekly(),
      analyticsAPI.monthly(),
      analyticsAPI.byDepartment(),
      attendanceAPI.list({ limit: 6 }),
    ]).then(([ov, wk, mn, dp, att]) => {
      setOverview(ov.data)
      setWeekly(wk.data)
      setMonthly(mn.data)
      setDeptData(dp.data)
      setRecentLog(att.data.records || [])
    }).catch(() => {
      // fallback mock data when backend not connected
      setOverview({ present_today:7, total_students:10, attendance_rate_today:70, enrolled_students:8 })
      setWeekly([{day:'Mon',present:42,absent:8},{day:'Tue',present:39,absent:11},{day:'Wed',present:45,absent:5},{day:'Thu',present:38,absent:12},{day:'Fri',present:41,absent:9},{day:'Sat',present:28,absent:22}])
      setMonthly([{month:'Aug',rate:82},{month:'Sep',rate:85},{month:'Oct',rate:88},{month:'Nov',rate:84},{month:'Dec',rate:79},{month:'Jan',rate:91},{month:'Feb',rate:94},{month:'Mar',rate:92},{month:'Apr',rate:89},{month:'May',rate:87}])
      setDeptData([{department:'Computer Science',rate:90},{department:'Electronics',rate:85},{department:'Mechanical',rate:76},{department:'Civil',rate:68},{department:'Business',rate:93}])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:300 }}><Spinner size={32} /></div>

  return (
    <div className="fade-in">
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:24, fontWeight:800, letterSpacing:'-0.5px' }}>System Dashboard</h1>
        <p style={{ fontSize:12, color:'var(--text3)', marginTop:4, fontFamily:'var(--mono)' }}>
          {new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})} · Real-time monitoring
        </p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        <StatCard label="Present Today"    value={overview?.present_today || 0}        icon="✓" color="#00ff88" changePct={5}  />
        <StatCard label="Total Students"   value={overview?.total_students || 0}        icon="◉" color="#00d4ff" changePct={2}  />
        <StatCard label="Attendance Rate"  value={`${overview?.attendance_rate_today || 0}%`} icon="⬡" color="#9b5fe0" changePct={3} />
        <StatCard label="Face Enrolled"    value={overview?.enrolled_students || 0}     icon="⚡" color="#f59e0b" changePct={0}  />
      </div>

      {/* Charts row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'7fr 5fr', gap:16, marginBottom:16 }}>
        <Card glow>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <div>
              <div style={{ fontSize:15, fontWeight:700 }}>Weekly Attendance</div>
              <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)', marginTop:2 }}>Present · Absent</div>
            </div>
            <Badge type="cyan">LIVE</Badge>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekly} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(30,45,69,.8)" />
              <XAxis dataKey="day" tick={{ fill:'#5a6478', fontSize:11, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#5a6478', fontSize:11, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="present" fill="#00d4ff" radius={[4,4,0,0]} name="Present" />
              <Bar dataKey="absent"  fill="rgba(239,68,68,.5)" radius={[4,4,0,0]} name="Absent" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card glow>
          <div style={{ fontSize:15, fontWeight:700, marginBottom:16 }}>By Department</div>
          {deptData.map(d => (
            <div key={d.department} style={{ marginBottom:14 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, fontSize:12 }}>
                <span style={{ color:'var(--text2)' }}>{d.department}</span>
                <span style={{ color: DEPT_COLORS[d.department] || '#00d4ff', fontFamily:'var(--mono)' }}>{d.rate}%</span>
              </div>
              <ProgressBar value={d.rate} color={DEPT_COLORS[d.department] || '#00d4ff'} />
            </div>
          ))}
        </Card>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'7fr 5fr', gap:16 }}>
        <Card glow>
          <div style={{ fontSize:15, fontWeight:700, marginBottom:16 }}>Monthly Trend</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d4ff" stopOpacity={.3} />
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(30,45,69,.8)" />
              <XAxis dataKey="month" tick={{ fill:'#5a6478', fontSize:10, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
              <YAxis domain={[60,100]} tick={{ fill:'#5a6478', fontSize:10, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="rate" stroke="#00d4ff" strokeWidth={2} fill="url(#cg)" name="Rate %" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card glow>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <div style={{ fontSize:15, fontWeight:700 }}>Live Log</div>
            <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, fontFamily:'var(--mono)' }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:'var(--green)', animation:'pulse 2s infinite' }} />
              <span style={{ color:'var(--green)' }}>ACTIVE</span>
            </div>
          </div>
          {recentLog.length === 0
            ? <div style={{ textAlign:'center', padding:'30px 0', color:'var(--text3)', fontSize:12, fontFamily:'var(--mono)' }}>No records yet today</div>
            : recentLog.map((r, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:'1px solid rgba(30,45,69,.5)' }}>
                <div style={{ width:32, height:32, borderRadius:8, background:'rgba(0,212,255,.15)', border:'1px solid rgba(0,212,255,.3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'var(--cyan)', fontFamily:'var(--mono)', flexShrink:0 }}>
                  {r.student_name?.slice(0,2).toUpperCase()}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.student_name}</div>
                  <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)' }}>{r.department}</div>
                </div>
                <span style={{ fontSize:11, fontFamily:'var(--mono)', color:'var(--text3)', flexShrink:0 }}>{r.time_in || '—'}</span>
              </div>
            ))
          }
        </Card>
      </div>
    </div>
  )
}
