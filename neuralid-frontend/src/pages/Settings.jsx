import { useState } from 'react'
import { toast } from '../hooks/useToast'
import { Card, Btn, Input, Select, Alert, PageHeader } from '../components/UI'

function Toggle({ label, desc, value, onChange }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 0', borderBottom:'1px solid rgba(30,45,69,.5)' }}>
      <div>
        <div style={{ fontSize:13, color:'var(--text)', fontWeight:500 }}>{label}</div>
        {desc && <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>{desc}</div>}
      </div>
      <div
        onClick={onChange}
        style={{ width:44, height:24, borderRadius:12, background: value?'rgba(0,212,255,.3)':'var(--bg3)', border:`1px solid ${value?'var(--cyan)':'var(--border)'}`, cursor:'pointer', position:'relative', transition:'all .2s', flexShrink:0 }}
      >
        <div style={{ position:'absolute', top:3, left: value?22:3, width:16, height:16, borderRadius:'50%', background: value?'var(--cyan)':'var(--text3)', transition:'all .2s' }} />
      </div>
    </div>
  )
}

export default function Settings() {
  const [cfg, setCfg] = useState({
    threshold: 85, liveness: true, spoofing: true, dups: true,
    autosave: true, notifications: true,
    model: 'CNN+HoG Hybrid',
    dbHost: 'localhost', dbPort: '3306', dbName: 'neuralid_db',
    apiBase: '/api/v1', jwtExpiry: '24h',
  })

  const toggle = (k) => setCfg(c => ({ ...c, [k]: !c[k] }))
  const set    = (k) => (e) => setCfg(c => ({ ...c, [k]: e.target.value }))

  const save = () => toast.success('Settings saved successfully')
  const testDb = () => toast.info('Testing database connection...')

  return (
    <div className="fade-in">
      <PageHeader title="System Settings" sub="Configure AI engine, database and security parameters" />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {/* AI Engine */}
        <div>
          <Card style={{ marginBottom:16 }}>
            <div style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>⚡ AI Engine</div>
            <div style={{ height:1, background:'var(--border)', margin:'12px 0' }} />
            <Toggle label="Liveness Detection"  desc="Detect real vs photo spoofing"    value={cfg.liveness}       onChange={() => toggle('liveness')} />
            <Toggle label="Anti-Spoofing"       desc="Block printed/screen faces"       value={cfg.spoofing}       onChange={() => toggle('spoofing')} />
            <Toggle label="Duplicate Prevention" desc="One entry per session per student" value={cfg.dups}           onChange={() => toggle('dups')} />

            <div style={{ padding:'14px 0', borderBottom:'1px solid rgba(30,45,69,.5)' }}>
              <div style={{ fontSize:13, color:'var(--text)', fontWeight:500, marginBottom:10 }}>Recognition Threshold</div>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <input
                  type="range" min={70} max={99} value={cfg.threshold}
                  onChange={e => setCfg(c => ({ ...c, threshold: +e.target.value }))}
                  style={{ flex:1, accentColor:'var(--cyan)' }}
                />
                <span style={{ fontFamily:'var(--mono)', color:'var(--cyan)', minWidth:40, textAlign:'right' }}>{cfg.threshold}%</span>
              </div>
            </div>

            <div style={{ paddingTop:14 }}>
              <div style={{ fontSize:11, fontFamily:'var(--mono)', color:'var(--text3)', letterSpacing:1, marginBottom:8, textTransform:'uppercase' }}>Recognition Model</div>
              <select
                value={cfg.model} onChange={set('model')}
                style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, padding:'9px 12px', color:'var(--text)', fontFamily:'var(--font)', fontSize:13, outline:'none' }}
              >
                {['CNN+HoG Hybrid','Deep CNN','dlib ResNet','MediaPipe Face'].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </Card>

          <Card>
            <div style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>◉ Notifications</div>
            <div style={{ height:1, background:'var(--border)', margin:'12px 0' }} />
            <Toggle label="Push Notifications" desc="Real-time alerts"              value={cfg.notifications} onChange={() => toggle('notifications')} />
            <Toggle label="Auto-save Reports"  desc="Daily export at midnight"      value={cfg.autosave}      onChange={() => toggle('autosave')} />
          </Card>
        </div>

        {/* DB + API */}
        <div>
          <Card style={{ marginBottom:16 }}>
            <div style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>⬡ Database</div>
            <div style={{ height:1, background:'var(--border)', margin:'12px 0' }} />
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Input label="Host"     value={cfg.dbHost} onChange={set('dbHost')} />
              <Input label="Port"     value={cfg.dbPort} onChange={set('dbPort')} />
              <Input label="Database" value={cfg.dbName} onChange={set('dbName')} />
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <Btn onClick={testDb} variant="ghost" size="sm">Test Connection</Btn>
              <Btn onClick={save}   variant="primary" size="sm">Save Config</Btn>
            </div>
          </Card>

          <Card>
            <div style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>⚙ API & Auth</div>
            <div style={{ height:1, background:'var(--border)', margin:'12px 0' }} />
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:20 }}>
              <Input label="API Base URL" value={cfg.apiBase}    onChange={set('apiBase')} />
              <Input label="JWT Expiry"   value={cfg.jwtExpiry}  onChange={set('jwtExpiry')} />
            </div>
            <Alert type="info">
              <span>ℹ</span>
              <span style={{ fontSize:12 }}>Backend: http://localhost:8000/api/v1</span>
            </Alert>
            <Btn onClick={save} variant="primary" style={{ width:'100%', justifyContent:'center', marginTop:16 }}>
              ⊕ Save All Settings
            </Btn>
          </Card>
        </div>
      </div>
    </div>
  )
}
