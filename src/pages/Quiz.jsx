import { useEffect, useRef, useState } from 'react'
import { QUIZ_LENGTH, QUIZ_TIME_DEFAULT, QUIZ_TOPICS, makeQuiz } from '../content.js'
import { pick } from '../i18n.js'
import { alreadyScored } from '../lib/stats.js'
import { dateKeyOf, fmtTime } from '../lib/util.js'
import { useApp, Icon, typingIn, fromKeyboard } from '../ui.jsx'
import { useCountUp, Confetti } from '../motion.jsx'

export default function Quiz() {
  const { store, me, data, t, lang, month, refresh, go } = useApp()
  const task = data.tasks.find((x) => x.type === 'quiz')
  // Whole-quiz time limit in seconds, set by an admin on the quiz task. 0 = no limit.
  const limit = task?.timeLimitSec ?? QUIZ_TIME_DEFAULT
  const [started, setStarted] = useState(false)
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState([])
  const [done, setDone] = useState(null)
  const [left, setLeft] = useState(limit)
  const [announce, setAnnounce] = useState('')
  const startedAt = useRef(0)
  const answersRef = useRef(answers)
  answersRef.current = answers
  const finished = useRef(false)
  // Decided once when the page opens: saving the result must not turn it into a practice round.
  const [practice] = useState(() => !me.groupId || !task || alreadyScored(data.subs, me.id, task.id, month))
  // This attempt's 8 questions: 2 random ones from each topic, options shuffled. Every visit gets a new set.
  const [quiz] = useState(makeQuiz)
  const q = quiz[i]
  const chosen = answers[i]
  // Keyboard: "Correct" / "Not correct" for screen readers, and where focus should go next (keyboard only).
  const [verdict, setVerdict] = useState('')
  const focusTo = useRef(null) // 'next' | 'question' | 'result'
  const nextBtn = useRef(null)
  const qHead = useRef(null)
  const resultBox = useRef(null)

  const finish = async (all, timeUp = false) => {
    if (finished.current) return // the timer and the Finish button can never both save
    finished.current = true
    const secs = Math.round((Date.now() - startedAt.current) / 1000)
    const timeTakenSec = limit ? Math.min(limit, secs) : secs
    // Unanswered questions count as wrong.
    const score = quiz.filter((qq, k) => all[k] === qq.a).length
    const answered = quiz.filter((qq, k) => all[k] !== undefined).length
    const points = Math.round((score / quiz.length) * (task?.points || 15)) // no speed bonus
    setDone({ score, points, timeUp, answered, timeTakenSec })
    setVerdict('')
    if (!practice) {
      await store.addSubmission({
        taskId: task.id, taskType: 'quiz', groupId: me.groupId, userId: me.id, userName: me.name,
        month, year: Number(month.slice(0, 4)), date: dateKeyOf(), createdAt: Date.now(),
        score, maxScore: quiz.length, status: 'approved', points, note: '', reviewedBy: 'auto', timeTakenSec,
        questionIds: quiz.map((x) => x.id),
      })
      refresh()
    }
  }

  // The countdown runs only after Start, from the real clock (so a slow tab does not give extra time).
  useEffect(() => {
    if (!started || !limit || done) return
    const end = startedAt.current + limit * 1000
    let said60 = false, said30 = false
    const tick = () => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(s)
      // Screen readers hear the time only twice, not every second.
      if (s <= 60 && s > 30 && !said60 && limit > 60) { said60 = true; setAnnounce(t('oneMinuteLeft')) }
      if (s <= 30 && s > 0 && !said30) { said30 = true; setAnnounce(t('thirtySecondsLeft')) }
      if (s === 0) finish(answersRef.current, true)
    }
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [started, done]) // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (k, keyboard) => {
    if (chosen !== undefined || done) return
    setAnswers((a) => { const n = [...a]; n[i] = k; return n })
    setVerdict(k === q.a ? t('correct') : `${t('notCorrect')}. ${t('correctWas')}: ${pick(q.o[q.a], lang)}`)
    if (keyboard) focusTo.current = 'next'
  }
  const advance = (keyboard) => {
    if (chosen === undefined) return
    if (keyboard) focusTo.current = i + 1 < quiz.length ? 'question' : 'result'
    setVerdict('')
    if (i + 1 < quiz.length) setI(i + 1); else finish(answers)
  }
  // 1–4 or A–D choose an answer, Enter goes on. Not while typing, with Ctrl/Alt/⌘, or over an open window.
  useEffect(() => {
    if (!started || done) return
    const k = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typingIn(e.target) || document.querySelector('[aria-modal="true"]')) return
      const n = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase())
      if (e.key.length === 1 && n >= 0) { e.preventDefault(); choose(n, true); return }
      // Enter on a focused button is that button's own click; only handle it when no control has focus.
      if (e.key === 'Enter' && !e.target.closest?.('button, a, input, select, textarea')) { e.preventDefault(); advance(true) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  useEffect(() => {
    const to = focusTo.current
    const el = to === 'next' ? nextBtn.current : to === 'question' ? qHead.current : to === 'result' ? resultBox.current : null
    if (el) { el.focus({ preventScroll: to === 'next' }); focusTo.current = null }
  })

  const begin = () => { startedAt.current = Date.now(); setLeft(limit); setStarted(true) }
  const back = <button className="btn ghost small" onClick={() => go(me.role === 'student' || me.role === 'monitor' ? 'home' : 'dashboard')}><Icon name="back" size={16} />{t('back')}</button>
  const limitText = limit ? t('minutesN').replace('{n}', Math.round(limit / 60)) : t('noLimit')

  if (done) {
    return (
      <div className="wrap page narrow stack">
        {back}
        <section className="card result" ref={resultBox} tabIndex={-1}>
          {done.timeUp && <p className="chip wait note"><Icon name="clock" size={14} />{t('timeUp')}</p>}
          <p className="eyebrow">{t('yourScore')}</p>
          <ScoreCount score={done.score} />
          {done.score >= 6 && <><p className="quizbadge"><Icon name="award" size={18} />{t('quizBadge')}</p><Confetti /></>}
          {done.timeUp && <p>{t('answeredOf').replace('{a}', done.answered).replace('{n}', quiz.length)}</p>}
          <p className="small muted num">{t('timeTaken')}: {fmtTime(done.timeTakenSec)}</p>
          {practice ? <p className="muted">{t('practice')}</p> : <p><b className="num">+{done.points}</b> {t('earned')}</p>}
        </section>
        <section className="card">
          <ol className="review-list">
            {quiz.map((qq, k) => {
              const right = answers[k] === qq.a
              return (
                <li key={k} className={right ? 'ok' : 'no'}>
                  <Icon name={right ? 'check' : 'x'} size={18} />
                  <div><span className="small muted">{pick(QUIZ_TOPICS.find((tp) => tp.id === qq.topic).name, lang)}</span><b>{pick(qq.q, lang)}</b><span className="small">{answers[k] === undefined ? t('notAnswered') + ' · ' : ''}{t('correctWas')}: {pick(qq.o[qq.a], lang)}</span></div>
                </li>
              )
            })}
          </ol>
          <p className="tip"><Icon name="heart" size={16} /> {t('feverTip')}</p>
        </section>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="wrap page narrow stack">
        {back}
        <section className="card result quizstart">
          <span className="taskicon"><Icon name="help" /></span>
          <h1>{pick(task?.title, lang) || t('quizTitle')}</h1>
          <p className="num"><b>{t('questionsN').replace('{n}', quiz.length)} · {limitText}</b></p>
          {limit > 0 && <p className="small muted">{t('quizTimeNote')}</p>}
          {practice && <p className="chip wait note">{t('practice')}</p>}
          <button className="btn amber" onClick={begin}><Icon name="play" size={16} />{t('start')}</button>
        </section>
      </div>
    )
  }

  return (
    <div className="wrap page narrow stack">
      <div className="spread">{back}<span className="small muted num">{t('question')} {i + 1} / {quiz.length}</span></div>
      {practice && <p className="chip wait note">{t('practice')}</p>}
      <div className="qprog">
        <div className="progress" aria-hidden="true"><span style={{ width: `${(i / quiz.length) * 100}%` }} /></div>
        {limit > 0 && (
          <span className={'qtimer num' + (left <= 30 ? ' low' : '')} role="timer" aria-label={t('timeLeft')}>
            <Icon name="clock" size={14} />{fmtTime(left)}
          </span>
        )}
      </div>
      <p className="sr-only" aria-live="assertive">{announce}</p>
      <p className="sr-only" aria-live="polite">{verdict}</p>
      <section className="card quiz">
        <h2 ref={qHead} tabIndex={-1}>{pick(q.q, lang)}</h2>
        <div className="options">
          {q.o.map((o, k) => {
            let cls = 'opt'
            if (chosen !== undefined) cls += k === q.a ? ' right' : k === chosen ? ' wrong' : ' dim'
            return (
              <button key={k} className={cls} disabled={chosen !== undefined}
                aria-keyshortcuts={`${k + 1} ${'ABCD'[k]}`} onClick={(e) => choose(k, fromKeyboard(e))}>
                <span className="optkey">{'ABCD'[k]}</span>{pick(o, lang)}
                {chosen !== undefined && k === q.a && <Icon name="check" size={18} />}
              </button>
            )
          })}
        </div>
        {chosen !== undefined && (
          <button ref={nextBtn} className="btn amber" style={{ marginTop: 18 }} aria-keyshortcuts="Enter"
            onClick={(e) => advance(fromKeyboard(e))}>
            {i + 1 < quiz.length ? t('next') : t('finish')}
          </button>
        )}
      </section>
    </div>
  )
}

function ScoreCount({ score }) {
  const shown = useCountUp(score, { ms: 700 })
  return <p className="big num"><span className="countnum" aria-hidden="true">{shown}</span><span className="sr-only">{score}</span><span>/{QUIZ_LENGTH}</span></p>
}
