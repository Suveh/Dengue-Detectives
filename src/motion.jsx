// Small, purposeful animations. Every one lasts under about a second, never covers a button
// (pointer-events: none), and is skipped when the device asks for reduced motion.
import { useEffect, useRef, useState } from 'react'

export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Counts from `from` up to `to` once, when the component appears. After that it simply follows `to`.
export function useCountUp(to, { from = 0, ms = 800, run = true } = {}) {
  const animate = useRef(run && !reducedMotion() && to !== from)
  const [value, setValue] = useState(animate.current ? from : to)
  const done = useRef(!animate.current)
  useEffect(() => {
    if (done.current) return
    let raf
    const t0 = performance.now()
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms)
      setValue(Math.round(from + (to - from) * (1 - (1 - p) ** 3))) // ease-out
      if (p < 1) raf = requestAnimationFrame(step)
      else done.current = true
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf) // if run again (React dev mode), it simply starts over
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return done.current ? to : value
}

// A short burst of about 40 paper pieces drawn on a canvas, then the canvas is removed.
export function Confetti({ pieces = 40, ms = 1200 }) {
  const ref = useRef(null)
  const [gone, setGone] = useState(() => reducedMotion())
  useEffect(() => {
    if (gone) return
    const c = ref.current, ctx = c.getContext('2d')
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const w = c.offsetWidth, h = c.offsetHeight
    c.width = w * dpr; c.height = h * dpr; ctx.scale(dpr, dpr)
    const colors = ['#f2b035', '#1f9d55', '#3f86ad', '#e0567a', '#ffffff']
    const bits = Array.from({ length: pieces }, (_, i) => ({
      x: w / 2, y: h * 0.42, vx: (Math.random() - 0.5) * 9, vy: -4 - Math.random() * 6,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4, s: 5 + Math.random() * 5, c: colors[i % colors.length],
    }))
    const t0 = performance.now()
    let raf, last = t0
    const frame = (now) => {
      const p = (now - t0) / ms
      if (p >= 1) return setGone(true)
      const k = Math.min(3, (now - last) / 16.7) // keeps the same speed when frames are slow
      last = now
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1
      for (const b of bits) {
        b.vy += 0.25 * k; b.x += b.vx * k; b.y += b.vy * k; b.r += b.vr * k
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); ctx.restore()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [gone, pieces, ms])
  return gone ? null : <canvas ref={ref} className="confetti" aria-hidden="true" />
}

// "+N" that floats up and fades, then removes itself.
export function FloatUp({ n, onDone }) {
  useEffect(() => { const id = setTimeout(onDone, 1100); return () => clearTimeout(id) }, [onDone])
  return <span className="floatup num" aria-hidden="true">+{n}</span>
}

// A tiny broom that sweeps once across its parent (used on the "sent" message).
export function Broom() {
  if (reducedMotion()) return null
  return (
    <svg className="broom" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 2 11 12" stroke="#c99a5b" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9.5 10.5 13 14l-3 7c-2 0-5-1.5-7-4l6.5-6.5z" fill="#f2b035" />
      <path d="M6 15.5l2.5 2.5M5 17.5l2 2" stroke="#7a5200" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}
