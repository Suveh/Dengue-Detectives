import { useEffect, useRef, useState } from 'react'
import { GAME_BREEDING, GAME_KINDS, GAME_SCENES, makeRound } from '../content.js'
import { pick } from '../i18n.js'
import { alreadyScored } from '../lib/stats.js'
import { dateKeyOf } from '../lib/util.js'
import { useApp, Icon, typingIn, useFocusTrap } from '../ui.jsx'
import Scene from '../Scene.jsx'

const SECONDS = 60
const TARGETS = GAME_BREEDING // always 6 of the 10 objects hold water

export default function Game() {
  const { store, me, data, t, lang, month, refresh, go } = useApp()
  const task = data.tasks.find((x) => x.type === 'game')
  const [phase, setPhase] = useState('intro') // intro | play | done
  // Which scene, and which objects hold water. A new one for every round, practice rounds included.
  const [round, setRound] = useState(() => makeRound())
  const [marks, setMarks] = useState({})
  const [left, setLeft] = useState(SECONDS)
  const [result, setResult] = useState(null)
  // Decided once when the page opens: saving the result must not turn it into a practice round.
  const [practice, setPractice] = useState(() => !me.groupId || !task || alreadyScored(data.subs, me.id, task.id, month))
  const [confirming, setConfirming] = useState(false) // "End the game now?" question under the bar
  const marksRef = useRef(marks)
  marksRef.current = marks
  const areaRef = useRef(null)
  const resultRef = useRef(null)
  // Was the last thing the player did a key press? Focus only moves for keyboard players (mouse/touch unchanged).
  const kbd = useRef(false)
  useEffect(() => {
    const k = () => { kbd.current = true }, p = () => { kbd.current = false }
    window.addEventListener('keydown', k, true); window.addEventListener('pointerdown', p, true)
    return () => { window.removeEventListener('keydown', k, true); window.removeEventListener('pointerdown', p, true) }
  }, [])
  // Screen readers hear the time and counts at most every 10 seconds (not every tick).
  const [status, setStatus] = useState('')
  const headerH = useHeaderHeight()

  const scene = GAME_SCENES.find((x) => x.id === round.sceneId)
  const labelOf = (id) => pick(GAME_KINDS[id][round.breeds[id] ? 'breed' : 'safe'], lang)
  const labels = Object.fromEntries(scene.items.map((id) => [id, labelOf(id)]))
  const found = Object.values(marks).filter((m) => m === 'found').length
  const wrong = Object.values(marks).filter((m) => m === 'wrong').length

  const ended = useRef(false)
  const end = async () => {
    if (ended.current) return
    ended.current = true
    const m = marksRef.current
    const f = Object.values(m).filter((x) => x === 'found').length
    const w = Object.values(m).filter((x) => x === 'wrong').length
    const points = Math.round((Math.max(0, f - w) / TARGETS) * (task?.points || 10))
    const reveal = { ...m }
    scene.items.forEach((id) => { if (round.breeds[id] && !reveal[id]) reveal[id] = 'missed' })
    setMarks(reveal)
    setResult({ found: f, wrong: w, points })
    setConfirming(false)
    setPhase('done')
    if (!practice) {
      await store.addSubmission({
        taskId: task.id, taskType: 'game', groupId: me.groupId, userId: me.id, userName: me.name,
        month, year: Number(month.slice(0, 4)), date: dateKeyOf(), createdAt: Date.now(),
        score: f, wrong: w, maxScore: TARGETS, sceneId: round.sceneId, status: 'approved', points, note: '', reviewedBy: 'auto',
      })
      refresh()
    }
  }

  useEffect(() => {
    if (phase !== 'play') return
    if (left <= 0) { end(); return }
    const id = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [phase, left]) // eslint-disable-line

  useEffect(() => { if (phase === 'play' && found === TARGETS) end() }, [found]) // eslint-disable-line

  useEffect(() => {
    if (phase === 'play' && left < SECONDS && left > 0 && left % 10 === 0) {
      setStatus(`${left}s · ${t('found')} ${found}/${TARGETS} · ${t('wrongTaps')} ${wrong}`)
    }
    if (phase !== 'play') setStatus('')
  }, [left, phase]) // eslint-disable-line

  // Esc during play opens "End the game now?" (Esc again, inside it, means keep playing).
  useEffect(() => {
    if (phase !== 'play' || confirming) return
    const k = (e) => {
      if (e.key !== 'Escape' || typingIn(e.target) || document.querySelector('[aria-modal="true"]')) return
      e.preventDefault(); setConfirming(true)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [phase, confirming])

  // Keyboard players: on Start / Play again, focus the first object; when the round ends, focus the result.
  useEffect(() => {
    if (!kbd.current) return
    if (phase === 'play') areaRef.current?.querySelector('.hot[data-order="0"]')?.focus({ preventScroll: true })
    if (phase === 'done') resultRef.current?.focus()
  }, [phase, round])

  const tap = (id) => {
    if (phase !== 'play' || marks[id]) return
    setMarks((m) => ({ ...m, [id]: round.breeds[id] ? 'found' : 'wrong' }))
  }
  // Play again: a fresh round (another scene, new water). The first round was already made when the page opened.
  const start = () => { if (result && !practice) setPractice(true); if (result) setRound((r) => makeRound(r.sceneId)); ended.current = false; setMarks({}); setLeft(SECONDS); setResult(null); setConfirming(false); setPhase('play') }

  // On Start, scroll so the control bar sits just under the site header with the whole picture below it.
  useEffect(() => {
    if (phase !== 'play' || !areaRef.current) return
    const top = areaRef.current.getBoundingClientRect().top + window.scrollY - headerH - 8
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }, [phase]) // eslint-disable-line

  return (
    <div className="wrap page stack">
      <div>
        <button className="btn ghost small" onClick={() => go(me.role === 'student' || me.role === 'monitor' ? 'home' : 'dashboard')}><Icon name="back" size={16} />{t('back')}</button>
      </div>
      <div className="gamehead">
        <h1>{t('gameTitle')}</h1>
        <p className="muted">{t('gameIntro')}</p>
        <div className="row" style={{ marginTop: 8, gap: 8 }}>
          <p className="chip note">{t('gameScene')}: {pick(scene.name, lang)}</p>
          {practice && <p className="chip wait note">{t('practice')}</p>}
        </div>
      </div>

      <div className={'gamearea' + (phase === 'play' ? ' playing' : '')} ref={areaRef} style={{ '--hh': headerH + 'px' }}>
        {/* Control bar above the picture; it stays under the site header while playing. */}
        {phase === 'play' && (
          <div className="gamebar" style={{ top: headerH }}>
            <div className="gbar-row">
              <div className="gamestats num">
                <span className={'chip' + (left <= 10 ? ' wait' : '')}><Icon name="clock" size={14} />{left}s</span>
                <span className="chip ok">{t('found')} {found}/{TARGETS}</span>
                <span className="chip no">{t('wrongTaps')} {wrong}</span>
              </div>
              <button className="btn gamedone" aria-expanded={confirming} onClick={() => setConfirming(true)}><Icon name="flag" size={18} />{t('imDone')}</button>
            </div>
            {confirming && <EndQuestion t={t} found={found} onYes={end} onNo={() => setConfirming(false)} />}
            <p className="sr-only" aria-live="polite">{status}</p>
          </div>
        )}
        <div className={'gamebox ' + phase}>
          <Scene round={round} marks={marks} onTap={tap} labels={labels} disabled={phase !== 'play'} />
          {phase === 'intro' && (
            <div className="gamecover">
              <button className="btn amber" onClick={start}><Icon name="play" size={16} />{t('start')} · {SECONDS}s</button>
            </div>
          )}
        </div>
      </div>

      {phase === 'done' && result && (
        <div className="grid2">
          <section className="card result" ref={resultRef} tabIndex={-1}>
            <p className="eyebrow">{t('yourScore')}</p>
            <p className="big num">{result.found}<span>/{TARGETS}</span></p>
            {result.wrong > 0 && <p className="small muted">{t('wrongTaps')}: {result.wrong}</p>}
            {practice ? <p className="muted">{t('practice')}</p> : <p><b className="num">+{result.points}</b> {t('earned')}</p>}
            <button className="btn ghost" style={{ marginTop: 12 }} onClick={start}>{t('playAgain')}</button>
          </section>
          <section className="card">
            <ul className="review-list">
              {scene.items.map((id) => {
                const m = marks[id], wet = round.breeds[id]
                const good = (wet && m === 'found') || (!wet && m !== 'wrong')
                return (
                  <li key={id} className={good ? 'ok' : 'no'}>
                    <Icon name={good ? 'check' : 'x'} size={18} />
                    <div>
                      <b>{labelOf(id)}</b>
                      <span className="small">{wet ? t('breeds') : t('safe') + ': ' + pick(GAME_KINDS[id].why, lang)}{m === 'missed' ? ' · ' + t('missed') : ''}{!wet && m === 'wrong' ? ' · ' + t('youTapped') : ''}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}

// "End the game now?": focus stays inside while it is open; Esc = keep playing; focus then goes back to
// whatever opened it (the "I'm done" button, or the object that had focus when Esc was pressed).
function EndQuestion({ t, found, onYes, onNo }) {
  const box = useRef(null)
  useFocusTrap(box, { onEscape: onNo })
  return (
    <div className="gconfirm" role="group" aria-label={t('imDone')} ref={box}>
      <p>{t('endConfirm').replace('{f}', found).replace('{n}', TARGETS)}</p>
      <div className="row">
        <button className="btn small" onClick={onYes}>{t('yesFinish')}</button>
        <button className="btn ghost small" data-autofocus onClick={onNo}>{t('keepPlaying')}</button>
      </div>
    </div>
  )
}

// Height of the sticky site header, so the game bar can sit just below it.
function useHeaderHeight() {
  const [h, setH] = useState(0)
  useEffect(() => {
    const el = document.querySelector('header.top')
    if (!el) return
    const ro = new ResizeObserver(() => setH(Math.round(el.getBoundingClientRect().height)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return h
}
