import { useEffect, useMemo, useRef, useState } from 'react'
import { pick, monthName } from '../i18n.js'
import { DEFAULT_TASKS, GAME_SCENES, quizQuestion } from '../content.js'
import { prevMonthKey, fmtTime } from '../lib/util.js'
import { useApp, Icon, StatusChip, TASK_ICON, Modal, fromKeyboard } from '../ui.jsx'

const AUTO = ['quiz', 'game'] // scored by the app itself
// Decisions made before reviewedById was saved are matched by name.
const isMine = (s, me) => (s.reviewedById ? s.reviewedById === me.id : s.reviewedBy === me.name)
const PAGE = 50

// The task a submission belongs to. If the task is missing (e.g. the standard tasks were never added),
// use the standard task of the same type.
const taskOf = (data, s) => data.tasks.find((x) => x.id === s.taskId) || DEFAULT_TASKS.find((x) => x.type === s.taskType)

// The teacher-in-charge approves every point that is not scored automatically.
export default function Review() {
  const { data, t, lang, store, me, refresh, notify } = useApp()
  const [tab, setTab] = useState('waiting')
  const [onlyMine, setOnlyMine] = useState(false)
  const pending = data.subs.filter((s) => s.status === 'pending').sort((a, b) => a.createdAt - b.createdAt)
  const allDecided = data.subs.filter((s) => s.reviewedAt && s.reviewedBy && s.reviewedBy !== 'auto').sort((a, b) => b.reviewedAt - a.reviewedAt)
  const decided = allDecided.filter((s) => !onlyMine || isMine(s, me)).slice(0, 8)

  // After a keyboard Approve/Reject, focus the card that takes its place (or the one before, or "All caught up").
  const focusAt = useRef(null)
  useEffect(() => {
    if (focusAt.current == null) return
    const cards = document.querySelectorAll('.rcard')
    const el = cards[Math.min(focusAt.current, cards.length - 1)] || document.querySelector('.allclear')
    if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }) }
    focusAt.current = null
  })
  const decide = async (s, status, points, keyboard) => {
    const at = pending.findIndex((x) => x.id === s.id)
    await store.reviewSubmission(s.id, { status, points: status === 'approved' ? points : 0, reviewedBy: me.name, reviewedById: me.id, reviewedAt: Date.now() })
    if (keyboard) focusAt.current = at
    await refresh()
    notify(status === 'approved' ? `${t('approved')} · +${points}` : t('rejected'))
  }
  const undo = async (s) => {
    await store.reviewSubmission(s.id, { status: 'pending', points: 0, reviewedBy: null, reviewedById: null, reviewedAt: null, changeReason: null })
    await refresh()
  }

  return (
    <div className="wrap page stack">
      <h1>{t('review')}</h1>
      <div className="seg big" role="tablist">
        <button role="tab" aria-selected={tab === 'waiting'} aria-pressed={tab === 'waiting'} onClick={() => setTab('waiting')}>
          {t('waitingTab').replace('{n}', pending.length)}
        </button>
        <button role="tab" aria-selected={tab === 'history'} aria-pressed={tab === 'history'} onClick={() => setTab('history')}>{t('history')}</button>
      </div>
      {tab === 'history' ? <History onUndo={undo} /> : <>
        {pending.length === 0 ? (
          <div className="card notice allclear" tabIndex={-1}><Icon name="checkCircle" size={28} /><p>{t('allClear')}</p></div>
        ) : (
          <div className="reviewgrid">
            {pending.map((s) => <ReviewCard key={s.id} s={s} onDecide={decide} />)}
          </div>
        )}
        {allDecided.length > 0 && (
          <section className="card">
            <div className="spread">
              <h2>{t('recentDecisions')}</h2>
              <label className="switch"><input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />{t('onlyMine')}</label>
            </div>
            {decided.length === 0 && <p className="muted">{t('noneYet')}</p>}
            <ul className="feed">
              {decided.map((s) => (
                <li key={s.id}>
                  <span className="avatar sm" aria-hidden="true">{(s.userName || '?').slice(0, 1)}</span>
                  <div className="feedmain">
                    <span><b>{s.userName}</b> · {data.groups.find((g) => g.id === s.groupId)?.name}</span>
                    <span className="small">{pick(taskOf(data, s)?.title, lang)}</span>
                    <span className="small muted">{s.date} · {isMine(s, me) ? t('byYou') : t('byName').replace('{name}', s.reviewedBy)}</span>
                  </div>
                  <span className="num hpts">{s.status === 'approved' ? `+${s.points} ${t('pts')}` : `0 ${t('pts')}`}</span>
                  <StatusChip status={s.status} />
                  <button className="btn ghost small" onClick={() => undo(s)}><Icon name="undo" size={14} />{t('undo')}</button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </>}
    </div>
  )
}

// Every reviewed submission of one month, with filters, totals and changes.
function History({ onUndo }) {
  const { data, t, lang, store, month } = useApp()
  const [mk, setMk] = useState(month)
  const [groupId, setGroupId] = useState('')
  const [taskId, setTaskId] = useState('')
  const [status, setStatus] = useState('')
  const [withAuto, setWithAuto] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  // Months of another year are loaded only when picked.
  const [other, setOther] = useState({})
  const year = mk.slice(0, 4), thisYear = month.slice(0, 4)
  const loadYear = async (y) => { const subs = await store.getSubmissions(y); setOther((o) => ({ ...o, [y]: subs })) }
  useEffect(() => { if (year !== thisYear && !other[year]) loadYear(year).catch(() => {}) }, [year]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setLimit(PAGE), [mk, groupId, taskId, status, withAuto])

  const months = useMemo(() => { const out = [month]; while (out.length < 12) out.push(prevMonthKey(out[out.length - 1])); return out }, [month])
  const tasks = useMemo(() => [...data.tasks, ...DEFAULT_TASKS.filter((d) => !data.tasks.some((x) => x.id === d.id))], [data.tasks])
  const pickedTask = tasks.find((x) => x.id === taskId)
  const showAuto = withAuto || AUTO.includes(pickedTask?.type)

  const source = year === thisYear ? data.subs : other[year]
  const rows = (source || [])
    .filter((s) => s.month === mk && (s.status === 'approved' || s.status === 'rejected'))
    .filter((s) => showAuto || !AUTO.includes(s.taskType))
    .filter((s) => (!groupId || s.groupId === groupId) && (!taskId || s.taskId === taskId) && (!status || s.status === status))
    .sort((a, b) => (b.reviewedAt || b.createdAt || 0) - (a.reviewedAt || a.createdAt || 0))
  const approved = rows.filter((s) => s.status === 'approved')
  const given = approved.reduce((n, s) => n + (Number(s.points) || 0), 0)
  const after = () => (year === thisYear ? null : loadYear(year))

  return (
    <section className="stack">
      <div className="card hfilters">
        <label>{t('monthTab')}
          <select className="inp" value={mk} onChange={(e) => setMk(e.target.value)}>
            {months.map((m) => <option key={m} value={m}>{monthName(m, lang)} {m.slice(0, 4)}</option>)}
          </select>
        </label>
        <label>{t('group')}
          <select className="inp" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
            <option value="">{t('allGroups')}</option>
            {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </label>
        <label>{t('task')}
          <select className="inp" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
            <option value="">{t('allTasks')}</option>
            {tasks.map((x) => <option key={x.id} value={x.id}>{pick(x.title, lang)}</option>)}
          </select>
        </label>
        <label>{t('status')}
          <select className="inp" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t('statusAll')}</option>
            <option value="approved">{t('approved')}</option>
            <option value="rejected">{t('rejected')}</option>
          </select>
        </label>
        <label className="switch"><input type="checkbox" checked={withAuto} onChange={(e) => setWithAuto(e.target.checked)} />{t('includeAuto')}</label>
      </div>

      {/* One results card: a header row with the count and totals, then the rows (or the empty message). */}
      {!source ? <div className="card hresults"><p className="muted hempty">{t('loading')}</p></div> : <>
        <div className="card hresults">
          <div className="hhead" aria-live="polite">
            <p className="hcount num">{rows.length === 1 ? t('nDecisionsOne') : t('nDecisionsMany').replace('{n}', rows.length)}</p>
            <div className="htotals num">
              <span className="chip ok"><Icon name="check" size={14} />{t('nApproved').replace('{n}', approved.length)}</span>
              <span className="chip no"><Icon name="x" size={14} />{t('nRejected').replace('{n}', rows.length - approved.length)}</span>
              <span className="chip"><Icon name="award" size={14} />{t('pointsGiven').replace('{n}', given)}</span>
            </div>
          </div>
          {rows.length === 0 ? (
            <div className="notice hempty"><Icon name="clipboard" size={28} /><p>{t('noHistory')}</p></div>
          ) : (
            <ul className="hlist">
              {rows.slice(0, limit).map((s) => <HistoryRow key={s.id} s={s} onUndo={async (x) => { await onUndo(x); await after() }} onChanged={after} />)}
            </ul>
          )}
        </div>
        {rows.length > limit && (
          <button className="btn ghost" onClick={() => setLimit((n) => n + PAGE)}>{t('showMore').replace('{n}', Math.min(PAGE, rows.length - limit))}</button>
        )}
      </>}
    </section>
  )
}

// The game scene a result was played in (older results have none).
const sceneOf = (s) => GAME_SCENES.find((x) => x.id === s.sceneId)

function HistoryRow({ s, onUndo, onChanged }) {
  const { data, t, lang, store, me, refresh, notify } = useApp()
  const task = taskOf(data, s)
  const group = data.groups.find((g) => g.id === s.groupId)
  const max = Math.max(task?.points ?? 10, Number(s.points) || 0)
  const [editing, setEditing] = useState(false)
  const [st, setSt] = useState(s.status)
  const [points, setPoints] = useState(s.points)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const open = () => { setSt(s.status); setPoints(s.status === 'approved' ? s.points : max); setReason(''); setEditing(true) }
  const save = async () => {
    setBusy(true)
    try {
      const pts = st === 'approved' ? Number(points) || 0 : 0
      await store.reviewSubmission(s.id, { status: st, points: pts, reviewedBy: me.name, reviewedById: me.id, reviewedAt: Date.now(), changeReason: reason.trim() || null })
      await refresh(); await onChanged?.()
      setEditing(false)
      notify(t('saved'))
    } finally { setBusy(false) }
  }
  const back = async () => { setBusy(true); try { await onUndo(s) } finally { setBusy(false) } }
  const by = s.reviewedBy === 'auto' ? t('proof_auto') : isMine(s, me) ? t('byYou') : s.reviewedBy ? t('byName').replace('{name}', s.reviewedBy) : ''

  // Grid areas: title + status on top, details (and the photo on the right), then the buttons.
  return (
    <li className={'hrow' + (s.hasPhoto ? ' hasphoto' : '')}>
      <div className="rtitle htitle">
        <span className="taskicon sm"><Icon name={TASK_ICON[s.taskType] || 'checkCircle'} size={16} /></span>
        <b>{pick(task?.title, lang) || '—'}</b>
      </div>
      <div className="hside">
        <StatusChip status={s.status} />
        <span className="num hpts">{s.status === 'approved' ? `+${s.points}` : '0'} {t('pts')}</span>
      </div>
      <div className="hmain">
        <p className="small muted">{[s.userName, group?.name || '—', s.date, by].filter(Boolean).join(' · ')}</p>
        {s.taskType === 'zone' && (
          <div className="zoneline">
            <span className="zoneletter sm">{s.zone}</span>
            <p className="zstats num small">
              <span className="nowrap">{t('found')}: <b>{s.spotsFound}</b></span>
              <span className="nowrap">{t('cleared')}: <b>{s.spotsCleared}</b></span>
            </p>
          </div>
        )}
        {s.taskType === 'quiz' && s.maxScore > 0 && (
          <p className="small num">{t('yourScore')}: <b>{s.score}/{s.maxScore}</b>{s.timeTakenSec != null && <> · {t('timeTaken')}: <b>{fmtTime(s.timeTakenSec)}</b></>}</p>
        )}
        {s.taskType === 'quiz' && s.questionIds?.length > 0 && (
          <details className="hqs small">
            <summary>{t('questionsAsked')} ({s.questionIds.length})</summary>
            <ol>
              {s.questionIds.map(quizQuestion).filter(Boolean).map((q) => (
                <li key={q.id}>{pick(q.q, lang)} <span className="muted">· {t('correctWas')}: {pick(q.o[q.a], lang)}</span></li>
              ))}
            </ol>
          </details>
        )}
        {s.taskType === 'game' && s.maxScore > 0 && (
          <p className="small num">
            {sceneOf(s) && <>{t('gameScene')}: <b>{pick(sceneOf(s).name, lang)}</b> · </>}
            {t('found')}: <b>{s.score}/{s.maxScore}</b>{s.wrong > 0 && <> · {t('wrongTaps')}: <b>{s.wrong}</b></>}
          </p>
        )}
        {s.note && <p className="rnote small">“{s.note}”</p>}
        {s.changeReason && <p className="small"><b>{t('reason')}:</b> {s.changeReason}</p>}
      </div>
      {s.hasPhoto && <div className="hphoto"><Thumb s={s} /></div>}
      <div className="hbtns">
        <button className="btn ghost small hact" aria-expanded={editing} onClick={() => (editing ? setEditing(false) : open())}><Icon name="pen" size={14} />{t('change')}</button>
        {!AUTO.includes(s.taskType) && <button className="btn ghost small hact" disabled={busy} onClick={back}><Icon name="undo" size={14} />{t('sendBack')}</button>}
      </div>
      {editing && (
        <div className="hedit">
          <div className="seg" role="group" aria-label={t('status')}>
            <button aria-pressed={st === 'approved'} onClick={() => setSt('approved')}>{t('approved')}</button>
            <button aria-pressed={st === 'rejected'} onClick={() => setSt('rejected')}>{t('rejected')}</button>
          </div>
          <label className="ptsfield">{t('maxPoints')} (0–{max})
            <input className="inp num" type="number" min="0" max={max} disabled={st !== 'approved'} value={st === 'approved' ? points : 0}
              onChange={(e) => setPoints(Math.max(0, Math.min(max, Number(e.target.value))))} />
          </label>
          <label className="hreason">{t('reason')}
            <input className="inp" maxLength={120} value={reason} placeholder={t('reasonHint')} onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className="row">
            <button className="btn small" disabled={busy} onClick={save}><Icon name="check" size={14} />{t('save')}</button>
            <button className="btn ghost small" onClick={() => setEditing(false)}>{t('cancel')}</button>
          </div>
        </div>
      )}
    </li>
  )
}

// A photo is fetched only when asked for, then shown small; tap it to see it larger.
function Thumb({ s }) {
  const { t, store } = useApp()
  const [photo, setPhoto] = useState(null)
  const [state, setState] = useState('idle') // idle | loading | none
  const [big, setBig] = useState(false)
  const load = async () => {
    setState('loading')
    try { const p = await store.getPhoto(s.id); p ? (setPhoto(p), setState('idle')) : setState('none') } catch { setState('none') }
  }
  return (
    <>
      {photo ? (
        <button className="hthumb" onClick={() => setBig(true)} aria-label={t('viewLarger')}><img src={photo} alt={t('photo')} /></button>
      ) : (
        <button className="hthumb" onClick={load} disabled={state !== 'idle'} aria-label={t('showPhoto')} title={t('showPhoto')}>
          {state === 'none' ? <span className="small muted">{t('noPhoto')}</span> : <Icon name={state === 'loading' ? 'clock' : 'image'} size={20} />}
        </button>
      )}
      {big && <Modal title={t('photo')} onClose={() => setBig(false)}><img className="hbig" src={photo} alt={t('photo')} /></Modal>}
    </>
  )
}

function ReviewCard({ s, onDecide }) {
  const { data, t, lang, store } = useApp()
  const task = taskOf(data, s)
  const group = data.groups.find((g) => g.id === s.groupId)
  const max = task?.points ?? 10 // only a deleted custom task has no standard task to fall back on
  const [points, setPoints] = useState(max)
  const [photo, setPhoto] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (s.hasPhoto) store.getPhoto(s.id).then(setPhoto).catch(() => {}) }, [s.id, s.hasPhoto, store])
  const go = async (status, e) => { const kb = fromKeyboard(e); setBusy(true); try { await onDecide(s, status, Number(points) || 0, kb) } finally { setBusy(false) } }
  return (
    <article className="card rcard" tabIndex={-1} aria-label={`${pick(task?.title, lang)} · ${s.userName}`}>
      <div className="rphoto">{photo ? <img src={photo} alt={t('photo')} /> : <span className="small muted"><Icon name="image" size={22} /><br />{t('noPhoto')}</span>}</div>
      <div className="stack rbody">
        <div className="rtitle">
          <span className="taskicon sm"><Icon name={TASK_ICON[s.taskType] || 'checkCircle'} size={16} /></span>
          <b>{pick(task?.title, lang)}</b>
        </div>
        <p className="small muted">{s.userName} · {group?.name} · {s.date}</p>
        {s.taskType === 'zone' && (
          <div className="zoneline">
            <span className="zoneletter sm">{s.zone}</span>
            <p className="zstats num">
              <span className="nowrap">{t('found')}: <b>{s.spotsFound}</b></span>
              <span className="nowrap">{t('cleared')}: <b>{s.spotsCleared}</b></span>
            </p>
          </div>
        )}
        {s.note && <p className="rnote">“{s.note}”</p>}
        {/* Points first; the two buttons stay together and move to their own line when the card is narrow. */}
        <div className="ractions">
          <label className="ptsfield">{t('maxPoints')}
            <input className="inp num" type="number" min="0" max={max} value={points} onChange={(e) => setPoints(Math.max(0, Math.min(max, Number(e.target.value))))} />
          </label>
          <div className="rbtns">
            <button className="btn" disabled={busy} onClick={(e) => go('approved', e)}><Icon name="check" size={16} />{t('approve')}</button>
            <button className="btn ghost" disabled={busy} onClick={(e) => go('rejected', e)}><Icon name="x" size={16} />{t('reject')}</button>
          </div>
        </div>
      </div>
    </article>
  )
}
