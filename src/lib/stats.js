// Turns submissions into the numbers shown on the dashboard.
// Only approved submissions earn points or count as results.
import { prevMonthKey } from './util.js'

const ok = (s) => s.status === 'approved'
const sum = (a) => a.reduce((x, y) => x + y, 0)
const byName = (a, b) => a.group.name.localeCompare(b.group.name)

export function leaderboard(groups, subs, scope, monthKey) {
  const pool = subs.filter((s) => ok(s) && (scope === 'year' || s.month === monthKey))
  const rows = groups.map((g) => ({ group: g, points: sum(pool.filter((s) => s.groupId === g.id).map((s) => s.points || 0)) }))
  rows.sort((a, b) => b.points - a.points || byName(a, b))
  let rank = 0, last = null
  rows.forEach((r, i) => { if (r.points !== last) { rank = i + 1; last = r.points } r.rank = rank })
  return rows
}

function monthNumbers(subs, mk) {
  const m = subs.filter((s) => s.month === mk)
  const a = m.filter(ok)
  const zones = a.filter((s) => s.taskType === 'zone')
  const quiz = a.filter((s) => s.taskType === 'quiz' && s.maxScore)
  return {
    cleared: sum(zones.map((s) => s.spotsCleared || 0)),
    found: sum(zones.map((s) => s.spotsFound || 0)),
    checks: zones.length,
    approved: a.length,
    quiz: quiz.length ? Math.round((100 * sum(quiz.map((s) => s.score / s.maxScore))) / quiz.length) : null,
    pending: m.filter((s) => s.status === 'pending').length,
  }
}

export function kpis(subs, mk) {
  const now = monthNumbers(subs, mk)
  const prevKey = prevMonthKey(mk)
  const prev = prevKey.slice(0, 4) === mk.slice(0, 4) ? monthNumbers(subs, prevKey) : null
  return { now, prev }
}

export function zoneTotals(groups, subs, mk) {
  return groups
    .map((g) => {
      const z = subs.filter((s) => ok(s) && s.taskType === 'zone' && s.groupId === g.id && s.month === mk)
      return { group: g, cleared: sum(z.map((s) => s.spotsCleared || 0)), found: sum(z.map((s) => s.spotsFound || 0)), checks: z.length }
    })
    .sort((a, b) => (a.group.zone || '').localeCompare(b.group.zone || ''))
}

export function monthlySeries(subs, months) {
  return months.map((mk) => ({ month: mk, ...monthNumbers(subs, mk) }))
}

// Top group of each finished month earns the "Dengue Detective Group" badge.
export function badgeWinners(groups, subs, months) {
  return months
    .map((mk) => ({ month: mk, top: leaderboard(groups, subs, 'month', mk)[0] }))
    .filter((r) => r.top && r.top.points > 0)
}

export function yearAwards(groups, subs, months) {
  const champion = leaderboard(groups, subs, 'year')[0]

  // Cleanest zone: fewest breeding spots found per weekly check (at least 4 checks).
  const zones = groups
    .map((g) => {
      const z = subs.filter((s) => ok(s) && s.taskType === 'zone' && s.groupId === g.id)
      return { group: g, checks: z.length, perCheck: z.length ? sum(z.map((s) => s.spotsFound || 0)) / z.length : null }
    })
    .filter((z) => z.checks >= 4)
    .sort((a, b) => a.perCheck - b.perCheck)
  const cleanest = zones[0] || null

  // Most improved: average monthly points in the last three finished months vs the first three.
  let improved = null
  if (months.length >= 6) {
    const first = months.slice(0, 3), last = months.slice(-3)
    const avg = (g, ms) => sum(ms.map((mk) => sum(subs.filter((s) => ok(s) && s.groupId === g.id && s.month === mk).map((s) => s.points || 0)))) / ms.length
    const rows = groups.map((g) => ({ group: g, gain: Math.round(avg(g, last) - avg(g, first)) })).sort((a, b) => b.gain - a.gain)
    if (rows[0] && rows[0].gain > 0) improved = rows[0]
  }
  return { champion: champion && champion.points > 0 ? champion : null, cleanest, improved }
}

// Whether this person has already earned points for a self-scored task this month.
export const alreadyScored = (subs, userId, taskId, mk) =>
  subs.some((s) => s.userId === userId && s.taskId === taskId && s.month === mk && s.status === 'approved' && !s.practice)
