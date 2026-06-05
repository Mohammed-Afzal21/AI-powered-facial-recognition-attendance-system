export const fmtDate = (d = new Date()) => {
  const dt = d instanceof Date ? d : new Date(d)
  return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`
}

export const fmtTime = (d = new Date()) => {
  const dt = d instanceof Date ? d : new Date(d)
  return `${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`
}

export const hexToRgb = (hex) => {
  const r = parseInt(hex.slice(1,3),16)
  const g = parseInt(hex.slice(3,5),16)
  const b = parseInt(hex.slice(5,7),16)
  return `${r},${g},${b}`
}

export const DEPARTMENTS = ['Computer Science','Electronics','Mechanical','Civil','Business']
export const YEARS       = ['1st Year','2nd Year','3rd Year','4th Year']

export const AVATAR_COLORS = ['#00d4ff','#9b5fe0','#00ff88','#f59e0b','#f97316','#ef4444']

export const initials = (name='') =>
  name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
