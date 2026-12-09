// Sample data for demo mode: six mixed groups, one school year of results.
import { DEFAULT_TASKS } from '../content.js'
import { monthKeyOf, monthsUpTo, pad, seeded } from '../lib/util.js'

const GROUPS = [
  ['g1', 'Team Neem', '6A · 7C · 8B', 'A', 'Main gate'],
  ['g2', 'Team Lotus', '6B · 7A · 8D', 'B', 'Canteen'],
  ['g3', 'Team Mango', '6C · 7D · 8A', 'C', 'Science lab'],
  ['g4', 'Team Banyan', '6D · 7B · 8C', 'D', 'Playground'],
  ['g5', 'Team Araliya', '7E · 8E · 9A', 'E', 'Library garden'],
  ['g6', 'Team Palmyrah', '7F · 8F · 9B', 'F', 'Back fence'],
]

const STUDENTS = {
  g1: ['Nila', 'Sahan', 'Fathima'],
  g2: ['Kavin', 'Dilini', 'Ahamed'],
  g3: ['Tharushi', 'Arun', 'Rizna'],
  g4: ['Pradeep', 'Meera', 'Ishan'],
  g5: ['Janani', 'Ruwan', 'Aysha'],
  g6: ['Keerthana', 'Nimesh', 'Shafeek'],
}

// How strongly each group starts and how much it improves over the year.
const FORM = { g1: [1.0, 0.1], g2: [0.85, 0.2], g3: [0.95, 0.0], g4: [0.6, 0.45], g5: [0.8, 0.15], g6: [0.75, 0.25] }
// How many breeding spots each zone tends to have (the back fence is the worst).
const ZONE_RISK = { A: 3, B: 5, C: 2.5, D: 4.5, E: 3.5, F: 6 }

// A drawing that stands in for a photo of a breeding spot in the demo.
const samplePhoto = (kind) => {
  const tyre = `<ellipse cx="200" cy="170" rx="120" ry="55" fill="#2b2b2b"/><ellipse cx="200" cy="165" rx="75" ry="28" fill="#5d8fb0"/><ellipse cx="180" cy="160" rx="20" ry="5" fill="#9cc3dc"/>`
  const pot = `<path d="M130 120h140l-18 90h-104z" fill="#b5552f"/><ellipse cx="200" cy="215" rx="110" ry="22" fill="#8a3e22"/><ellipse cx="200" cy="212" rx="95" ry="14" fill="#5d8fb0"/><path d="M200 120c-10-40 20-60 30-80" stroke="#3d7a3a" stroke-width="8" fill="none"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#c9b99a"/><rect y="230" width="400" height="70" fill="#a8977a"/>${kind === 'pot' ? pot : tyre}</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

export function buildDemoData(today = new Date()) {
  const rnd = seeded(2026)
  const thisMonth = monthKeyOf(today)
  const groups = GROUPS.map(([id, name, classes, zone, zoneName]) => ({ id, name, classes, zone, zoneName }))
  const tasks = DEFAULT_TASKS.map((t) => ({ ...t }))

  const users = [
    { id: 'u-admin', name: 'Kasun', role: 'admin', groupId: null },
    { id: 'u-teacher', name: 'Shanthi', role: 'teacher', groupId: null },
    { id: 'u-mon1', name: 'Dinuka', role: 'monitor', groupId: 'g1' },
    { id: 'u-mon2', name: 'Vithusan', role: 'monitor', groupId: 'g3' },
  ]
  for (const g of groups) STUDENTS[g.id].forEach((n, i) => users.push({ id: `u-${g.id}-${i}`, name: n, role: 'student', groupId: g.id }))

  const subs = []
  const photos = {}
  let n = 0
  const add = (s) => { const id = `s${++n}`; subs.push({ id, ...s }); return id }
  const months = monthsUpTo(thisMonth)

  months.forEach((mk, mi) => {
    const isNow = mk === thisMonth
    const lastDay = isNow ? today.getDate() : 28
    const progress = mi / Math.max(1, months.length - 1)
    for (const g of groups) {
      const [base, growth] = FORM[g.id]
      const effort = Math.min(1, base + growth * progress)
      const students = users.filter((u) => u.groupId === g.id && u.role === 'student')
      const monitor = g.id === 'g1' || g.id === 'g2' || g.id === 'g4' ? users[2] : users[3]
      const at = (day) => new Date(Number(mk.slice(0, 4)), Number(mk.slice(5)) - 1, day, 10).getTime()

      // Weekly zone checks: fewer spots as the habit takes hold.
      for (let w = 0; w < 4; w++) {
        const day = 3 + w * 7
        if (day > lastDay) break
        const found = Math.max(0, Math.round(ZONE_RISK[g.zone] * (1.15 - 0.6 * progress) + (rnd() - 0.5) * 3))
        const cleared = rnd() < 0.12 && found > 0 ? found - 1 : found
        // This week's checks for zones B, D and F are left for the teacher to approve in the demo.
        const pending = isNow && day + 7 > lastDay && 'BDF'.includes(g.zone)
        const id = add({
          taskId: 'zone', taskType: 'zone', groupId: g.id, userId: monitor.id, userName: monitor.name,
          month: mk, date: `${mk}-${pad(day)}`, createdAt: at(day), zone: g.zone, spotsFound: found, spotsCleared: cleared,
          note: found ? `Cleared ${cleared} of ${found} spots near the ${g.zoneName.toLowerCase()}.` : 'No breeding spots found.',
          status: pending ? 'pending' : 'approved', points: pending ? 0 : 20, hasPhoto: pending && found > 0,
          reviewedBy: pending ? null : 'Shanthi',
        })
        if (pending && found > 0) photos[id] = samplePhoto(g.zone === 'B' ? 'pot' : 'tyre')
      }

      students.forEach((s, si) => {
        const day = 5 + si * 4
        if (day > lastDay) return
        // Nila (the first demo student) has the quiz and game still to do this month.
        const leaveForDemo = isNow && s.id === 'u-g1-0'
        // Monthly quiz: scores climb over the year.
        if (!leaveForDemo && rnd() < 0.55 + effort * 0.4) {
          const score = Math.min(8, Math.max(2, Math.round(3 + 2.5 * progress + effort * 1.2 + (rnd() - 0.5) * 2.5)))
          add({ taskId: 'quiz', taskType: 'quiz', groupId: g.id, userId: s.id, userName: s.name, month: mk, date: `${mk}-${pad(day)}`, createdAt: at(day),
            score, maxScore: 8, status: 'approved', points: Math.round((score / 8) * 15), note: '', reviewedBy: 'auto' })
        }
        if (!leaveForDemo && rnd() < 0.3 + effort * 0.4) {
          const found = Math.min(6, Math.max(2, Math.round(3 + effort * 3 + (rnd() - 0.5) * 2)))
          const wrong = rnd() < 0.3 ? 1 : 0
          add({ taskId: 'game', taskType: 'game', groupId: g.id, userId: s.id, userName: s.name, month: mk, date: `${mk}-${pad(day + 1)}`, createdAt: at(day + 1),
            score: found, wrong, maxScore: 6, status: 'approved', points: Math.round((Math.max(0, found - wrong) / 6) * 10), note: '', reviewedBy: 'auto' })
        }
        if (rnd() < 0.25 + effort * 0.5 && day + 2 <= lastDay) {
          const pending = isNow
          add({ taskId: 'home', taskType: 'home', groupId: g.id, userId: s.id, userName: s.name, month: mk, date: `${mk}-${pad(day + 2)}`, createdAt: at(day + 2),
            note: 'Checked flower pots, the roof gutter and the back yard with my parent. Emptied two containers.',
            status: pending ? 'pending' : rnd() < 0.06 ? 'rejected' : 'approved', points: pending ? 0 : 10, hasPhoto: false, reviewedBy: pending ? null : 'Shanthi' })
        }
        if (si === 1 && rnd() < 0.2 + effort * 0.4) {
          add({ taskId: 'teach', taskType: 'teach', groupId: g.id, userId: s.id, userName: s.name, month: mk, date: `${mk}-${pad(day)}`, createdAt: at(day),
            note: 'I showed my grandmother why we change the water in the vase every week.', status: isNow ? 'pending' : 'approved', points: isNow ? 0 : 5, hasPhoto: false, reviewedBy: isNow ? null : 'Shanthi' })
        }
      })
      if (rnd() < 0.15 + effort * 0.45 && 12 <= lastDay) {
        const s = students[2]
        add({ taskId: 'poster', taskType: 'poster', groupId: g.id, userId: s.id, userName: s.name, month: mk, date: `${mk}-12`, createdAt: at(12),
          note: 'Our slogan in Sinhala and Tamil: “Empty the water, stop the bite.”', status: 'approved', points: 15, hasPhoto: false, reviewedBy: 'Shanthi' })
      }
    }
  })
  return { groups, tasks, users, subs, photos }
}
