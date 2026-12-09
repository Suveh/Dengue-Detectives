import { createContext, useContext, useEffect, useRef, useState } from 'react'

export const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

// ---- Keyboard helpers -------------------------------------------------------------------------------------

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// True while the person is typing in a field, so single-key shortcuts must not fire.
export const typingIn = (el) => !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

// A click that came from the keyboard (Enter/Space on a button) has no pointer position: detail is 0.
// Used to move focus only for keyboard users, so mouse and touch behave exactly as before.
export const fromKeyboard = (e) => !!e && e.detail === 0

// Keeps Tab inside `ref` while it is shown, closes on Esc, and gives focus back to whatever opened it.
// `initial`: a selector for the element to focus first (default: the first focusable one, or the box itself).
export function useFocusTrap(ref, { onEscape, initial } = {}) {
  const esc = useRef(onEscape)
  esc.current = onEscape
  // Who opened it: read during the first render, before React's autoFocus moves focus into the box.
  const [opener] = useState(() => document.activeElement)
  useEffect(() => {
    const box = ref.current
    if (!box) return
    // The safe choice (marked data-autofocus, e.g. Cancel) gets focus first; otherwise the first control.
    const first = (initial && box.querySelector(initial)) || box.querySelector('[data-autofocus]') || box.querySelector(FOCUSABLE)
    ;(first || box).focus({ preventScroll: true })
    const key = (e) => {
      if (e.key === 'Escape' && esc.current) { e.preventDefault(); e.stopPropagation(); esc.current(); return }
      if (e.key !== 'Tab') return
      const items = [...box.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
      if (!items.length) { e.preventDefault(); return }
      const a = items[0], z = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === a || !box.contains(document.activeElement))) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && (document.activeElement === z || !box.contains(document.activeElement))) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', key, true)
    return () => {
      document.removeEventListener('keydown', key, true)
      // Back to the opener, if it is still on the page (it may have been removed, e.g. after "Yes, remove"),
      // unless focus has already gone somewhere on purpose (e.g. a tap on another button outside the box).
      const now = document.activeElement
      const lost = !now || now === document.body || box.contains(now)
      if (lost && opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

const P = {
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
  chart: <><line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" /></>,
  clipboard: <><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" /></>,
  checkCircle: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>,
  sliders: <><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
  camera: <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></>,
  award: <><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  help: <><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  pin: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></>,
  pen: <><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></>,
  trash: <><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  back: <><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></>,
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
  undo: <><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></>,
  down: <><polyline points="23 18 13.5 8.5 8.5 13.5 1 6" /><polyline points="17 18 23 18 23 12" /></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>,
  flag: <><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></>,
  key: <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />,
  up: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>,
}

export function Icon({ name, size = 20, stroke = 2, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{P[name]}</svg>
  )
}

export const TASK_ICON = { zone: 'pin', home: 'home', quiz: 'help', game: 'image', poster: 'pen', teach: 'heart', custom: 'checkCircle' }

// A magnifying glass with a mosquito inside: the app's mark.
export function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="20" cy="20" r="15" fill="#f2b035" />
      <circle cx="20" cy="20" r="11" fill="#fff" />
      <path d="M31 31l11 11" stroke="#f2b035" strokeWidth="6" strokeLinecap="round" />
      <g stroke="#113d3c" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M14 14l12 12M26 14L14 26" stroke="#c8352b" strokeWidth="2.4" />
        <ellipse cx="20" cy="21" rx="2" ry="5" fill="#113d3c" />
        <path d="M18.5 17l-4-3M21.5 17l4-3M18 22l-5 2M22 22l5 2M18.5 25l-3 4M21.5 25l3 4M20 16v-3" />
      </g>
    </svg>
  )
}

export function StatusChip({ status }) {
  const { t } = useApp()
  if (status === 'approved') return <span className="chip ok"><Icon name="check" size={14} />{t('approved')}</span>
  if (status === 'rejected') return <span className="chip no"><Icon name="x" size={14} />{t('rejected')}</span>
  return <span className="chip wait"><Icon name="clock" size={14} />{t('pending')}</span>
}

// A box (inline confirm question, etc.) that keeps focus inside while shown. Esc calls onEscape if given.
export function TrapBox({ onEscape, ...props }) {
  const box = useRef(null)
  useFocusTrap(box, { onEscape })
  return <div ref={box} {...props} />
}

export function Modal({ title, onClose, children }) {
  const { t } = useApp()
  const box = useRef(null)
  useFocusTrap(box, { onEscape: onClose })
  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
        <div className="spread" style={{ marginBottom: 14 }}>
          <h2>{title}</h2>
          <button className="iconbtn" onClick={onClose} aria-label={t('close')} title={t('close')}><Icon name="x" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
