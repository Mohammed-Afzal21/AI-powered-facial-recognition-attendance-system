import { useState, useEffect } from 'react'
import { attendanceAPI } from '../services/api'
import { toast } from '../hooks/useToast'
import { Card, Badge, ConfBar, Btn, SearchBar, Table, Td, Tabs, PageHeader, Spinner } from '../components/UI'
import { Icons } from '../components/Icons'
import { DEPARTMENTS, fmtDate } from '../utils/helpers'

export default function Attendance() {
  const [records,    setRecords]    = useState([])
  const [summary,    setSummary]    = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [dept,       setDept]       = useState('All')
  const [dateFilter, setDateFilter] = useState(fmtDate())
  const [tab,        setTab]        = useState("Today's Records")

  const load = () => {
    setLoading(true)
    const params = {}
    if (dept !== 'All') params.department = dept
    if (tab === 'History' && dateFilter) params.date = dateFilter
    if (tab === "Today's Records") params.date = fmtDate()
    if (search) params.search = search

    Promise.all([
      attendanceAPI.list(params),
      attendanceAPI.todaySummary(),
    ]).then(([r, s]) => {
      setRecords(r.data.records || [])
      setSummary(s.data)
    }).catch(() => {
      // fallback
      setRecords([])
      setSummary({ present:0, absent:0, total:0, rate:0 })
    }).finally(() => setLoading(false))
  }

  useEffect(load, [tab, dept, dateFilter])

  const filtered = records.filter(r => {
    if (!search) return true
    const q = search.toLowerCase()
    return r.student_name?.toLowerCase().includes(q) || r.student_id?.toLowerCase().includes(q)
  })

  const exportCSV = async () => {
    try {
      const params = {}
      if (dept !== 'All') params.department = dept
      if (dateFilter) params.date = dateFilter
      const res = await attendanceAPI.exportCSV(params)
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url; a.download = `attendance_${dateFilter || 'all'}.csv`; a.click()
      URL.revokeObjectURL(url)
      toast.success('Attendance exported as CSV')
    } catch { toast.error('Export failed') }
  }

  return (
    <div className="fade-in">
      <PageHeader title="Attendance Records" sub="Track, filter and export attendance data">
        <Btn onClick={exportCSV} variant="ghost"><Icons.download /> Export CSV</Btn>
      </PageHeader>

      {/* Summary cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
        {[
          ['Present Today',  summary?.present || 0, 'var(--green)'],
          ['Absent Today',   summary?.absent  || 0, 'var(--red)'],
          ['Rate',           `${summary?.rate || 0}%`, 'var(--cyan)'],
          ['Total Records',  records.length,          'var(--purple)'],
        ].map(([l,v,c]) => (
          <div key={l} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:16, textAlign:'center' }}>
            <div style={{ fontSize:24, fontWeight:800, fontFamily:'var(--mono)', color:c }}>{v}</div>
            <div style={{ fontSize:11, color:'var(--text3)', marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>

      <Tabs tabs={["Today's Records","History"]} active={tab} onChange={setTab} />

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:16, alignItems:'center' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search student..." />
        <select
          value={dept} onChange={e => setDept(e.target.value)}
          style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, padding:'9px 28px 9px 12px', color:'var(--text)', fontFamily:'var(--font)', fontSize:13, outline:'none', appearance:'none', backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%235a6478' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat:'no-repeat', backgroundPosition:'right 10px center', width:200 }}
        >
          <option>All</option>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
        {tab === 'History' && (
          <input
            type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
            style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, padding:'9px 12px', color:'var(--text)', fontFamily:'var(--font)', fontSize:13, outline:'none', width:160 }}
          />
        )}
      </div>

      <Card>
        {loading
          ? <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'60px 0' }}><Spinner size={28} /></div>
          : <Table heads={['Student','ID','Department','Date','Status','Time In','Confidence']}>
              {filtered.length === 0
                ? <tr><td colSpan={7} style={{ textAlign:'center', padding:'50px', color:'var(--text3)' }}>No records found</td></tr>
                : filtered.map((r,i) => (
                  <tr key={i}>
                    <Td>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div style={{ width:28, height:28, borderRadius:6, background:'rgba(0,212,255,.12)', border:'1px solid rgba(0,212,255,.25)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'var(--cyan)', fontFamily:'var(--mono)', flexShrink:0 }}>
                          {r.student_name?.slice(0,2).toUpperCase()}
                        </div>
                        <span style={{ color:'var(--text)', fontSize:13 }}>{r.student_name}</span>
                      </div>
                    </Td>
                    <Td><span style={{ fontFamily:'var(--mono)', color:'var(--cyan)', fontSize:12 }}>{r.student_id}</span></Td>
                    <Td><span style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:4, padding:'2px 8px', fontSize:11, fontFamily:'var(--mono)', color:'var(--text3)' }}>{r.department}</span></Td>
                    <Td><span style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--text2)' }}>{r.date}</span></Td>
                    <Td>{r.status==='present' ? <Badge type="green">● Present</Badge> : <Badge type="red">○ Absent</Badge>}</Td>
                    <Td><span style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--text2)' }}>{r.time_in || '—'}</span></Td>
                    <Td style={{ minWidth:130 }}>
                      {r.confidence ? <ConfBar value={parseFloat(r.confidence)} /> : <span style={{ color:'var(--text3)' }}>—</span>}
                    </Td>
                  </tr>
                ))
              }
            </Table>
        }
      </Card>
    </div>
  )
}
