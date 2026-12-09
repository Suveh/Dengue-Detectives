import { useEffect, useMemo, useRef, useState } from 'react'
import { monthName } from '../i18n.js'
import { badgeWinners, kpis, leaderboard, monthlySeries, yearAwards, zoneTotals } from '../lib/stats.js'
import { monthsUpTo } from '../lib/util.js'
import { useApp, Icon } from '../ui.jsx'

export default function Dashboard() {
  const { data, t, lang, month } = useApp()
  const months = useMemo(() => monthsUpTo(month), [month])
  const [mk, setMk] = useState(month)
  const [scope, setScope] = useState('month')
  const k = useMemo(() => kpis(data.subs, mk), [data, mk])
  const board = useMemo(() => leaderboard(data.groups, data.subs, scope, mk), [data, scope, mk])
  const zones = useMemo(() => zoneTotals(data.groups, data.subs, mk), [data, mk])
  const series = useMemo(() => monthlySeries(data.subs, months), [data, months])
  const finished = months.filter((m) => m !== month)
  // The gold card shines once per browser tab, not on every visit.
  const [shine] = useState(() => { try { return !sessionStorage.getItem('dd-shine') } catch { return false } })
  useEffect(() => { try { sessionStorage.setItem('dd-shine', '1') } catch { /* private mode */ } }, [])
  const winners = useMemo(() => badgeWinners(data.groups, data.subs, finished), [data, finished.length]) // eslint-disable-line
  const awards = useMemo(() => yearAwards(data.groups, data.subs, finished), [data, finished.length]) // eslint-disable-line
  const leader = leaderboard(data.groups, data.subs, 'month', mk)[0]

  // Headline: who leads, and how the number of breeding spots has moved since the start of the year.
  const firstWithChecks = series.find((s) => s.checks > 0)
  const selected = series.find((s) => s.month === mk)
  const perCheck = (s) => (s && s.checks ? s.found / s.checks : null)
  const a = perCheck(firstWithChecks), b = perCheck(selected)
  const drop = a && b !== null && firstWithChecks.month !== mk ? Math.round((1 - b / a) * 100) : null

  return (
    <div className="page">
      <section className="dash-head wrap">
        <div className="spread">
          <div>
            <p className="eyebrow">{t('dashboard')} · {monthName(mk, lang, true)}</p>
            <h1>{leader && leader.points > 0 ? <>{leader.group.name} · <span className="num">{leader.points}</span> {t('points')}</> : t('noData')}</h1>
            {drop !== null && (
              <p className="lead drop">
                <Icon name={drop >= 0 ? 'down' : 'up'} size={20} />
                <span><b className="num">{Math.abs(drop)}%</b> {drop >= 0 ? t('fewerSpots') : t('moreSpots')} · {monthName(firstWithChecks.month, lang)} → {monthName(mk, lang)}</span>
              </p>
            )}
          </div>
          <label className="field monthpick">{t('monthTab')}
            <select value={mk} onChange={(e) => setMk(e.target.value)}>
              {[...months].reverse().map((m) => <option key={m} value={m}>{monthName(m, lang, true)}</option>)}
            </select>
          </label>
        </div>
      </section>

      <div className="wrap stack page-body">
        <div className="kpis">
          <Kpi label={t('kSpots')} now={k.now.cleared} prev={k.prev?.cleared} t={t} partial={mk === month} />
          <Kpi label={t('kTasks')} now={k.now.approved} prev={k.prev?.approved} t={t} partial={mk === month} />
          <Kpi label={t('kQuiz')} now={k.now.quiz} prev={k.prev?.quiz} unit="%" t={t} />
          <Kpi label={t('kPending')} now={k.now.pending} t={t} quiet />
        </div>

        <div className="grid2">
          <section className="card">
            <div className="spread" style={{ marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>{t('leaderboard')}</h2>
              <div className="seg" role="group">
                <button aria-pressed={scope === 'month'} onClick={() => setScope('month')}>{t('monthTab')}</button>
                <button aria-pressed={scope === 'year'} onClick={() => setScope('year')}>{t('yearTab')}</button>
              </div>
            </div>
            <ol className="board">
              {board.map((r) => (
                <li key={r.group.id} className={r.rank === 1 && r.points > 0 ? 'first' : ''}>
                  <span className="rk num">{r.rank}</span>
                  <div className="bname"><b>{r.group.name}</b><span className="small muted">{r.group.classes}</span></div>
                  <div className="bbar"><span style={{ width: `${board[0].points ? (100 * r.points) / board[0].points : 0}%` }} /></div>
                  <b className="bpts num nowrap">{r.points} {t('pts')}</b>
                </li>
              ))}
            </ol>
          </section>

          <section className="card">
            <h2>{t('zoneChart')}</h2>
            {zones.every((z) => z.checks === 0) && <p className="muted small">{t('noData')}</p>}
            <Columns rows={zones.map((z) => ({ key: z.group.id, label: z.group.zone, sub: z.group.zoneName, value: z.cleared, ghost: z.found }))} />
            <p className="small muted legend"><span className="sw solid" /> {t('spotsCleared')} <span className="sw ghost" /> {t('spotsFound')}</p>
          </section>
        </div>

        <div className="grid2 even">
          <section className="card">
            <h2>{t('spotsTrend')}</h2>
            <Columns rows={series.map((s) => ({ key: s.month, label: monthName(s.month, lang), value: s.cleared, ghost: s.found, hl: s.month === mk }))} compact />
            <p className="small muted legend"><span className="sw solid" /> {t('spotsCleared')} <span className="sw ghost" /> {t('spotsFound')}</p>
          </section>
          <section className="card">
            <h2>{t('quizTrend')}</h2>
            <Line points={series.map((s) => ({ label: monthName(s.month, lang), value: s.quiz, hl: s.month === mk }))} />
          </section>
        </div>

        <section className="awards">
          <div className="wrapin">
            <h2><Icon name="award" size={24} /> {t('awards')}</h2>
            <div className="awardgrid">
              <div className={'award gold' + (shine ? ' shine' : '')}>
                <span className="alabel">{t('leadingNow')}</span>
                <b>{leaderboard(data.groups, data.subs, 'month', month)[0]?.group.name || '—'}</b>
                <span className="small">{t('monthBadge')}</span>
              </div>
              <div className="award">
                <span className="alabel">{t('champion')}</span>
                <b>{awards.champion?.group.name || '—'}</b>
                {awards.champion && <span className="small num">{awards.champion.points} {t('points')}</span>}
              </div>
              <div className="award">
                <span className="alabel">{t('cleanest')}</span>
                <b>{awards.cleanest ? `${awards.cleanest.group.zone} · ${awards.cleanest.group.zoneName}` : '—'}</b>
                {awards.cleanest && <span className="small num">{awards.cleanest.perCheck.toFixed(1)} {t('fewestPerCheck')}</span>}
              </div>
              <div className="award">
                <span className="alabel">{t('improved')}</span>
                <b>{awards.improved?.group.name || '—'}</b>
                {awards.improved && <span className="small num">+{awards.improved.gain} {t('morePerMonth')}</span>}
              </div>
            </div>
            <p className="small anote">{t('yearEndNote')}</p>
            {winners.length > 0 && (
              <>
                <h3 style={{ marginTop: 18 }}>{t('badgeHistory')}</h3>
                <ul className="winners">
                  {winners.map((w) => <li key={w.month}><span className="num">{monthName(w.month, lang)}</span><b>{w.top.group.name}</b></li>)}
                </ul>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

// Counts for a month still in progress are not compared with a full month.
function Kpi({ label, now, prev, unit = '', t, quiet, partial }) {
  const has = now !== null && now !== undefined
  const d = has && !partial && prev !== null && prev !== undefined ? now - prev : null
  return (
    <div className={'kpi card' + (quiet ? ' quiet' : '')}>
      <span className="klabel">{label}</span>
      <span className="kval num">{has ? now + unit : '—'}</span>
      {partial && <span className="kdelta">{t('soFar')}</span>}
      {d !== null && <span className={'kdelta ' + (d > 0 ? 'up' : d < 0 ? 'down' : '')}>{d > 0 ? '+' : ''}{d}{unit} {t('vsLast')}</span>}
    </div>
  )
}

// On narrow charts: always the selected month, then every second month,
// except the months right next to the selected one, which would crowd it.
function showNarrowLabel(i, hlIndex) {
  if (i === hlIndex) return true
  if (hlIndex >= 0 && Math.abs(i - hlIndex) === 1) return false
  return i % 2 === 0
}

// Vertical bars: solid = cleared, pale behind = found.
// On a narrow box, the compact chart shows only the highlighted value and every second label.
function Columns({ rows, compact }) {
  const ref = useRef(null)
  const [w, setW] = useState(480)
  const empty = !rows.length
  useEffect(() => {
    const el = ref.current
    if (!compact || !el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth || 480))
    ro.observe(el)
    return () => ro.disconnect()
  }, [compact, empty])
  const max = Math.max(1, ...rows.map((r) => Math.max(r.value || 0, r.ghost || 0)))
  if (empty) return null
  const narrow = compact && w < 420
  // Hidden text keeps its space, so the bars stay level and lined up.
  const hide = (show) => (show ? undefined : { visibility: 'hidden' })
  const hlIndex = rows.findIndex((r) => r.hl)
  return (
    <div className={'cols' + (compact ? ' compact' : '')} ref={ref}>
      {rows.map((r, i) => (
        <div key={r.key} className={'col' + (r.hl ? ' hl' : '')}>
          <span className="cval num" style={hide(!narrow || r.hl)}>{r.value}</span>
          <div className="ctrack">
            <span className="cghost" style={{ height: `${(100 * (r.ghost || 0)) / max}%` }} />
            <span className="cbar" style={{ height: `${(100 * (r.value || 0)) / max}%` }} />
          </div>
          <span className="clabel" style={hide(!narrow || showNarrowLabel(i, hlIndex))}>{r.label}</span>
          {r.sub && !compact && <span className="csub">{r.sub}</span>}
        </div>
      ))}
    </div>
  )
}

// A small line chart drawn at the box's real size.
function Line({ points }) {
  const ref = useRef(null)
  const [w, setW] = useState(480)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth || 480))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const h = 220, padL = 34, padR = 14, padT = 28, padB = 28
  const vals = points.map((p) => p.value)
  const known = points.map((p, i) => ({ ...p, i })).filter((p) => p.value !== null)
  const x = (i) => padL + (i * (w - padL - padR)) / Math.max(1, points.length - 1)
  const y = (v) => padT + (1 - v / 100) * (h - padT - padB)
  const path = known.map((p, k) => `${k ? 'L' : 'M'}${x(p.i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ')
  const narrow = w < 420
  const hlIndex = points.findIndex((p) => p.hl)
  return (
    <div className="linebox" ref={ref}>
      {vals.every((v) => v === null) ? null : (
        <svg width={w} height={h} role="img" aria-label={known.map((p) => `${p.label} ${p.value}%`).join(', ')}>
          {[0, 50, 100].map((g) => (
            <g key={g}>
              <line x1={padL} x2={w - padR} y1={y(g)} y2={y(g)} className="grid" />
              <text x={padL - 6} y={y(g) + 4} textAnchor="end" className="axis">{g}%</text>
            </g>
          ))}
          <path d={`${path} L${x(known[known.length - 1].i)} ${y(0)} L${x(known[0].i)} ${y(0)}Z`} className="area" />
          <path d={path} className="ln" />
          {known.map((p) => (
            <g key={p.i}>
              <circle cx={x(p.i)} cy={y(p.value)} r={p.hl ? 6 : 3.5} className={p.hl ? 'dot hl' : 'dot'} />
              {p.hl && <text x={x(p.i)} y={y(p.value) - 12} textAnchor="middle" className="dlabel">{p.value}%</text>}
            </g>
          ))}
          {points.map((p, i) => (!narrow || showNarrowLabel(i, hlIndex)) && <text key={i} x={x(i)} y={h - 8} textAnchor="middle" className="axis">{p.label}</text>)}
        </svg>
      )}
    </div>
  )
}
