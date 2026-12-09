import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useCountUp, FloatUp } from '../motion.jsx'
import { pick } from '../i18n.js'
import { leaderboard, alreadyScored } from '../lib/stats.js'
import { useApp, Icon, StatusChip, TASK_ICON } from '../ui.jsx'
import SubmitModal from './SubmitModal.jsx'

export default function Home() {
  const { me, data, t, lang, month, go } = useApp()
  const [submitting, setSubmitting] = useState(null)
  const group = data.groups.find((g) => g.id === me.groupId)
  const board = useMemo(() => leaderboard(data.groups, data.subs, 'month', month), [data, month])

  if (!group) {
    return <div className="wrap page"><div className="card notice"><Icon name="users" size={28} /><p>{t('noGroup')}</p></div></div>
  }

  const mine = board.find((r) => r.group.id === group.id)
  const members = data.users.filter((u) => u.groupId === group.id)
  const groupSubs = data.subs.filter((s) => s.groupId === group.id && s.month === month).sort((a, b) => b.createdAt - a.createdAt)
  const tasks = data.tasks.filter((x) => x.active)
  const taskName = (id) => pick(data.tasks.find((x) => x.id === id)?.title, lang) || id

  return (
    <div className="page">
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">{t('thisMonth')} · {t('zone')} {group.zone} · {group.zoneName}</p>
            <h1>{group.name}</h1>
            <p className="hero-sub">{group.classes}</p>
            <ul className="members" aria-label={t('members')}>
              {members.map((u) => <li key={u.id} className={u.id === me.id ? 'me' : ''}><span>{u.name.slice(0, 1)}</span>{u.name}</li>)}
            </ul>
          </div>
          <div className="scorebox">
            <Points value={mine.points} groupId={group.id} month={month} />
            <span className="biglabel">{t('points')}</span>
            <span className="rankline">{t('rank')} <b>{mine.rank}</b> {t('of')} {board.length}</span>
          </div>
        </div>
        <p className="wrap hero-note">{t('teamwork')}</p>
      </section>

      <div className="wrap grid2 page-body">
        <section className="card">
          <h2>{t('monthTasks')}</h2>
          <ul className="tasklist">
            {tasks.map((task) => {
              const myTries = data.subs.filter((s) => s.userId === me.id && s.taskId === task.id && s.month === month)
              const last = myTries.sort((a, b) => b.createdAt - a.createdAt)[0]
              const scored = alreadyScored(data.subs, me.id, task.id, month)
              let action
              if (task.type === 'quiz') action = <button className="btn small" onClick={() => go('quiz')}><Icon name="play" size={14} />{t('doQuiz')}</button>
              else if (task.type === 'game') action = <button className="btn small" onClick={() => go('game')}><Icon name="play" size={14} />{t('playGame')}</button>
              else if (task.type === 'zone') action = me.role === 'monitor'
                ? <button className="btn small" onClick={() => go('zone-check')}>{t('logIt')}</button>
                : <span className="small muted">{t('role_monitor')}</span>
              else action = <button className="btn small ghost" onClick={() => setSubmitting(task)}><Icon name="camera" size={16} />{t('submitProof')}</button>
              return (
                <li key={task.id} className="task">
                  <span className="taskicon"><Icon name={TASK_ICON[task.type] || 'checkCircle'} /></span>
                  <div className="taskmain">
                    <b>{pick(task.title, lang)}</b>
                    <span className="small muted">{['quiz', 'game'].includes(task.type) ? t('upTo') + ' ' : ''}{task.points} {t('pts')} · {t('proof_' + task.proof)}</span>
                    {last && <span className="taskstate">{scored && task.proof === 'auto' ? <span className="chip ok"><Icon name="check" size={14} />+{last.points}</span> : <StatusChip status={last.status} />}{myTries.length > 1 && <span className="small muted">{myTries.length} × {t('doneTimes')}</span>}</span>}
                  </div>
                  <div className="taskact">{action}</div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="card">
          <h2>{t('recent')}</h2>
          {groupSubs.length === 0 ? <p className="muted">{t('nothingYet')}</p> : (
            <ul className="feed">
              {groupSubs.slice(0, 10).map((s) => (
                <li key={s.id}>
                  <span className="avatar sm" aria-hidden="true">{(s.userName || '?').slice(0, 1)}</span>
                  <div className="feedmain">
                    <span><b>{s.userName}</b> · {taskName(s.taskId)}</span>
                    <span className="small muted">{s.date}{s.taskType === 'zone' ? ` · ${s.spotsCleared}/${s.spotsFound} ${t('spotsCleared').toLowerCase()}` : ''}</span>
                  </div>
                  <span className="feedpts">{s.status === 'approved' ? <b className="num">+{s.points}</b> : <StatusChip status={s.status} />}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {submitting && <SubmitModal task={submitting} onClose={() => setSubmitting(null)} />}
    </div>
  )
}

// Remembers (for this browser tab) the points last shown, so a return visit shows "+N" instead of counting again.
function Points({ value, groupId, month }) {
  const key = `dd-seen-points-${groupId}-${month}`
  const seen = useRef(null)
  if (seen.current === null) { try { seen.current = sessionStorage.getItem(key) } catch { seen.current = '' } }
  const first = seen.current === '' || seen.current == null
  const shown = useCountUp(value, { run: first })
  const [floats, setFloats] = useState([])
  const prev = useRef(first ? value : Number(seen.current))
  useEffect(() => {
    if (value > prev.current) setFloats((f) => [...f, { id: Date.now(), n: value - prev.current }])
    prev.current = value
    try { sessionStorage.setItem(key, String(value)) } catch { /* private mode */ }
  }, [value, key])
  const drop = useCallback((id) => setFloats((f) => f.filter((x) => x.id !== id)), [])
  return (
    <span className="big num pointsnum">
      <span className="pointsval" aria-hidden="true">{shown}</span><span className="sr-only">{value}</span>
      {floats.map((f) => <FloatUp key={f.id} n={f.n} onDone={() => drop(f.id)} />)}
    </span>
  )
}
