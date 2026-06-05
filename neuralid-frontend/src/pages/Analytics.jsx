import { useState, useEffect } from 'react'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { analyticsAPI } from '../services/api'
import { Card, Badge, ConfBar, Spinner, PageHeader } from '../components/UI'

const DEPT_COLORS = ['#00d4ff','#9b5fe0','#00ff88','#f59e0b','#f97316']

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:8, padding:'10px 14px', fontSize:12, fontFamily:'var(--mono)' }}>
      <div style={{ color:'var(--text)', marginBottom:6, fontWeight:600 }}>{label}</div>
      {payload.map((p,i) => <div key={i} style={{ color:p.color }}>{p.name}: {p.value}{p.name?.includes('Rate') || p.name==='rate'?'%':''}</div>)}
    </div>
  )
}

export default function Analytics() {
  const [monthly,  setMonthly]  = useState([])
  const [weekly,   setWeekly]   = useState([])
  const [deptData, setDeptData] = useState([])
  const [topStuds, setTopStuds] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([
      analyticsAPI.monthly(),
      analyticsAPI.weekly(),
      analyticsAPI.byDepartment(),
      analyticsAPI.topStudents(10),
    ]).then(([m,w,d,t]) => {
      setMonthly(m.data)
      setWeekly(w.data)
      setDeptData(d.data.map((x,i) => ({ ...x, fill: DEPT_COLORS[i % DEPT_COLORS.length] })))
      setTopStuds(t.data)
    }).catch(() => {
      setMonthly([{month:'Aug',rate:82},{month:'Sep',rate:85},{month:'Oct',rate:88},{month:'Nov',rate:84},{month:'Dec',rate:79},{month:'Jan',rate:91},{month:'Feb',rate:94},{month:'Mar',rate:92},{month:'Apr',rate:89},{month:'May',rate:87}])
      setWeekly([{day:'Mon',present:42,absent:8},{day:'Tue',present:39,absent:11},{day:'Wed',present:45,absent:5},{day:'Thu',present:38,absent:12},{day:'Fri',present:41,absent:9},{day:'Sat',present:28,absent:22}])
      setDeptData([{department:'Computer Science',rate:90,fill:'#00d4ff'},{department:'Electronics',rate:85,fill:'#9b5fe0'},{department:'Mechanical',rate:76,fill:'#f59e0b'},{department:'Civil',rate:68,fill:'#f97316'},{department:'Business',rate:93,fill:'#00ff88'}])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:300 }}><Spinner size={32} /></div>

  return (
    <div className="fade-in">
      <PageHeader title="Analytics & Insights" sub="AI-powered attendance intelligence · Trend analysis" />

      {/* Monthly trend */}
      <Card glow style={{ marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
          <div>
            <div style={{ fontSize:15, fontWeight:700 }}>Monthly Attendance Rate</div>
            <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)', marginTop:2 }}>10-month trend · All departments</div>
          </div>
          <Badge type="cyan">2025–26</Badge>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={monthly}>
            <defs>
              <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#9b5fe0" stopOpacity={.4} />
                <stop offset="95%" stopColor="#9b5fe0" stopOpacity={0}  />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(30,45,69,.8)" />
            <XAxis dataKey="month" tick={{ fill:'#5a6478', fontSize:11, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
            <YAxis domain={[60,100]} tick={{ fill:'#5a6478', fontSize:11, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="rate" stroke="#9b5fe0" strokeWidth={2} fill="url(#ag)" name="rate" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Weekly + Pie */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
        <Card glow>
          <div style={{ fontSize:15, fontWeight:700, marginBottom:16 }}>Weekly Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(30,45,69,.8)" />
              <XAxis dataKey="day" tick={{ fill:'#5a6478', fontSize:11, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#5a6478', fontSize:11, fontFamily:'var(--mono)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Legend wrapperStyle={{ fontSize:11, fontFamily:'var(--mono)', color:'var(--text3)' }} />
              <Bar dataKey="present" fill="#00d4ff" radius={[3,3,0,0]} name="Present" />
              <Bar dataKey="absent"  fill="#ef4444" radius={[3,3,0,0]} name="Absent"  fillOpacity={.6} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card glow>
          <div style={{ fontSize:15, fontWeight:700, marginBottom:16 }}>By Department</div>
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <ResponsiveContainer width="55%" height={180}>
              <PieChart>
                <Pie data={deptData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="rate">
                  {deptData.map((d,i) => <Cell key={i} fill={d.fill} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex:1 }}>
              {deptData.map((d,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10, fontSize:12 }}>
                  <div style={{ width:8, height:8, borderRadius:2, background:d.fill, flexShrink:0 }} />
                  <span style={{ color:'var(--text2)', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.department}</span>
                  <span style={{ color:d.fill, fontFamily:'var(--mono)', fontWeight:700 }}>{d.rate}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Top students */}
      {topStuds.length > 0 && (
        <Card>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <div style={{ fontSize:15, fontWeight:700 }}>Top Students by Attendance</div>
            <Badge type="green">Top {topStuds.length}</Badge>
          </div>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr>{['Rank','Student','Department','Days Present'].map(h=>(
                  <th key={h} style={{ padding:'10px 14px', textAlign:'left', fontSize:11, fontFamily:'var(--mono)', color:'var(--text3)', letterSpacing:1, textTransform:'uppercase', borderBottom:'1px solid var(--border)' }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {topStuds.map((s,i) => (
                  <tr key={s.student_id}>
                    <td style={{ padding:'12px 14px', borderBottom:'1px solid rgba(30,45,69,.5)' }}>
                      <span style={{ fontFamily:'var(--mono)', color: i<3?'var(--amber)':'var(--text3)', fontWeight: i<3?700:400 }}>#{i+1}</span>
                    </td>
                    <td style={{ padding:'12px 14px', borderBottom:'1px solid rgba(30,45,69,.5)' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div style={{ width:28, height:28, borderRadius:6, background:'rgba(0,212,255,.12)', border:'1px solid rgba(0,212,255,.25)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'var(--cyan)', fontFamily:'var(--mono)' }}>
                          {s.name?.slice(0,2).toUpperCase()}
                        </div>
                        <span style={{ color:'var(--text)', fontSize:13 }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 14px', borderBottom:'1px solid rgba(30,45,69,.5)' }}>
                      <span style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:4, padding:'2px 8px', fontSize:11, fontFamily:'var(--mono)', color:'var(--text3)' }}>{s.department}</span>
                    </td>
                    <td style={{ padding:'12px 14px', borderBottom:'1px solid rgba(30,45,69,.5)', fontFamily:'var(--mono)', color:'var(--cyan)', fontWeight:700 }}>{s.days_present}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
