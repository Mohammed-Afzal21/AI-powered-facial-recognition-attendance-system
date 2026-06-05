import { useState, useEffect } from 'react'
import { studentsAPI, attendanceAPI } from '../services/api'
import { toast } from '../hooks/useToast'
import { Card, Badge, Avatar, ConfBar, Btn, Modal, SearchBar, Input, Select, Table, Td, PageHeader, Spinner } from '../components/UI'
import { Icons } from '../components/Icons'
import { DEPARTMENTS, YEARS, initials, AVATAR_COLORS } from '../utils/helpers'

const EMPTY = { name:'', student_id:'', email:'', department:'Computer Science', year:'1st Year' }

export default function Students() {
  const [students,   setStudents]   = useState([])
  const [attendance, setAttendance] = useState({})
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [modal,      setModal]      = useState(false)
  const [editId,     setEditId]     = useState(null)
  const [delId,      setDelId]      = useState(null)
  const [form,       setForm]       = useState(EMPTY)
  const [saving,     setSaving]     = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [studRes, attRes] = await Promise.all([
        studentsAPI.list(),
        attendanceAPI.list({ limit: 200 }),
      ])

      const studs = studRes.data
      setStudents(studs)

      const records = attRes.data?.records || []

      const countMap = {}
      records.forEach(r => {
        countMap[r.student_id.toUpperCase()] = (countMap[r.student_id.toUpperCase()] || 0) + 1
      })

      const uniqueDates = [...new Set(records.map(r => r.date))]
      const totalDays = uniqueDates.length || 1

      const pctMap = {}
      studs.forEach(s => {
        const count = countMap[s.student_id.toUpperCase()] || 0
        pctMap[s.student_id] = Math.min(100, Math.round((count / totalDays) * 100))
      })

      setAttendance(pctMap)
    } catch {
      toast.error('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = students.filter(s => {
    const q = search.toLowerCase()
    const match = s.name.toLowerCase().includes(q) || s.student_id.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
    return match && (deptFilter === 'All' || s.department === deptFilter)
  })

  const openAdd  = () => { setForm(EMPTY); setEditId(null); setModal(true) }
  const openEdit = (s) => { setForm({ name:s.name, student_id:s.student_id, email:s.email, department:s.department, year:s.year }); setEditId(s.student_id); setModal(true) }

  const save = async () => {
    if (!form.name || !form.student_id) { toast.warn('Name and Student ID are required'); return }
    setSaving(true)
    try {
      if (editId) {
        await studentsAPI.update(editId, form)
        toast.success('Student updated successfully')
      } else {
        await studentsAPI.create(form)
        toast.success('Student added successfully')
      }
      setModal(false); load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Save failed')
    } finally { setSaving(false) }
  }

  const del = async () => {
    try {
      await studentsAPI.delete(delId)
      toast.info('Student removed')
      setDelId(null); load()
    } catch { toast.error('Delete failed') }
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))
  const colorFor = (s) => AVATAR_COLORS[students.indexOf(s) % AVATAR_COLORS.length] || '#00d4ff'

  return (
    <div className="fade-in">
      <PageHeader title="Student Registry" sub={`${students.length} registered · ${students.filter(s=>s.enrolled).length} with face data`}>
        <Btn onClick={openAdd} variant="primary"><Icons.plus /> Add Student</Btn>
      </PageHeader>

      <div style={{ display:'flex', gap:10, marginBottom:20, alignItems:'center' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name, ID or email..." />
        <select
          value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
          style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, padding:'9px 28px 9px 12px', color:'var(--text)', fontFamily:'var(--font)', fontSize:13, outline:'none', appearance:'none', backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%235a6478' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat:'no-repeat', backgroundPosition:'right 10px center', width:200 }}
        >
          <option>All</option>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      <Card>
        {loading
          ? <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'60px 0' }}><Spinner size={28} /></div>
          : <Table heads={['Student','ID','Department','Year','Attendance','Face Status','Actions']}>
              {filtered.length === 0
                ? <tr><td colSpan={7} style={{ textAlign:'center', padding:'50px', color:'var(--text3)' }}>No students found</td></tr>
                : filtered.map(s => (
                  <tr key={s.student_id} onMouseEnter={e=>{[...e.currentTarget.cells].forEach(c=>c.style.background='rgba(0,212,255,.02)')}} onMouseLeave={e=>{[...e.currentTarget.cells].forEach(c=>c.style.background='')}}>
                    <Td>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <Avatar initials={initials(s.name)} color={colorFor(s)} size={32} />
                        <div>
                          <div style={{ color:'var(--text)', fontWeight:600, fontSize:13 }}>{s.name}</div>
                          <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)' }}>{s.email}</div>
                        </div>
                      </div>
                    </Td>
                    <Td><span style={{ fontFamily:'var(--mono)', color:'var(--cyan)', fontSize:12 }}>{s.student_id}</span></Td>
                    <Td><span style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:4, padding:'2px 8px', fontSize:11, fontFamily:'var(--mono)', color:'var(--text3)' }}>{s.department}</span></Td>
                    <Td>{s.year}</Td>
                    <Td style={{ minWidth:160 }}>
                      <ConfBar value={attendance[s.student_id] || 0} />
                    </Td>
                    <Td>{s.enrolled ? <Badge type="green">● Registered</Badge> : <Badge type="amber">○ Pending</Badge>}</Td>
                    <Td>
                      <div style={{ display:'flex', gap:6 }}>
                        <Btn onClick={() => openEdit(s)} variant="ghost" size="sm"><Icons.edit /></Btn>
                        <Btn onClick={() => setDelId(s.student_id)} variant="danger" size="sm"><Icons.trash /></Btn>
                      </div>
                    </Td>
                  </tr>
                ))
              }
            </Table>
        }
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Edit Student' : 'Add New Student'}
        footer={<><Btn onClick={() => setModal(false)} variant="ghost">Cancel</Btn><Btn onClick={save} variant="primary" disabled={saving}>{saving ? <Spinner size={14}/> : null}{editId ? 'Save Changes' : 'Add Student'}</Btn></>}
      >
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <Input label="Full Name"   value={form.name}       onChange={f('name')}       placeholder="e.g. John Doe" />
          <Input label="Student ID"  value={form.student_id} onChange={f('student_id')} placeholder="e.g. CS001" />
          <div style={{ gridColumn:'1/-1' }}>
            <Input label="Email" type="email" value={form.email} onChange={f('email')} placeholder="student@university.edu" />
          </div>
          <Select label="Department" value={form.department} onChange={f('department')}>
            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
          </Select>
          <Select label="Year" value={form.year} onChange={f('year')}>
            {YEARS.map(y => <option key={y}>{y}</option>)}
          </Select>
        </div>
      </Modal>

      <Modal open={!!delId} onClose={() => setDelId(null)} title="Confirm Delete"
        footer={<><Btn onClick={() => setDelId(null)} variant="ghost">Cancel</Btn><Btn onClick={del} variant="danger">Delete Student</Btn></>}
      >
        <p style={{ color:'var(--text2)', lineHeight:1.6 }}>Are you sure you want to remove this student? Their face data and attendance records will also be deleted. This cannot be undone.</p>
      </Modal>
    </div>
  )
}