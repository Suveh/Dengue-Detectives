export const pad = (n) => String(n).padStart(2, '0')

// Month and date keys use the local date, never UTC.
export const monthKeyOf = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
export const dateKeyOf = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const prevMonthKey = (key) => {
  const y = Number(key.slice(0, 4)), m = Number(key.slice(5, 7))
  return m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`
}
// All months of the school year (January to the given month).
export const monthsUpTo = (key) => {
  const y = key.slice(0, 4), m = Number(key.slice(5, 7))
  return Array.from({ length: m }, (_, i) => `${y}-${pad(i + 1)}`)
}
export const parseDateKey = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const daysBetween = (a, b) => Math.round((parseDateKey(b) - parseDateKey(a)) / 86400000)

// Seconds as m:ss (e.g. 135 -> 2:15).
export const fmtTime = (sec) => `${Math.floor(sec / 60)}:${pad(Math.max(0, Math.round(sec)) % 60)}`

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

// Small, repeatable random numbers for the demo data.
export function seeded(seed = 7) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

// Shrink a photo to at most 900 px and a JPEG of roughly 80–150 KB,
// small enough to keep in the database on Firebase's free plan.
export function compressImage(file, max = 900, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      let out = c.toDataURL('image/jpeg', quality)
      if (out.length > 700000) out = c.toDataURL('image/jpeg', 0.5)
      resolve(out)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image.')) }
    img.src = url
  })
}
