// Demo mode: everything is kept in this browser's localStorage.
// It has the same functions as the Firebase store, so the app does not care which one runs.
import { buildDemoData } from './seed.js'
import { newId } from '../lib/util.js'
import { usernameTry, randomPassword, validUsername } from '../lib/logins.js'

const KEY = 'dengue-detectives-demo-v1'
const SESSION = 'dengue-detectives-demo-session'
let memory = null // used when the browser blocks storage
let memSession = null

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* storage unavailable */ }
  if (!memory) memory = buildDemoData()
  persist(memory)
  return memory
}
function persist(db) {
  memory = db
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* keep in memory */ }
}
const clone = (x) => JSON.parse(JSON.stringify(x))
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 60))

let listeners = []
function emit() {
  const uid = getSessionId()
  const user = uid ? load().users.find((u) => u.id === uid) || null : null
  listeners.forEach((cb) => cb(user ? clone(user) : null))
}
function getSessionId() { try { return localStorage.getItem(SESSION) } catch { return memSession } }
function setSessionId(id) {
  memSession = id
  try { id ? localStorage.setItem(SESSION, id) : localStorage.removeItem(SESSION) } catch { /* memory only */ }
}

export const localStore = {
  mode: 'demo',
  onUser(cb) { listeners.push(cb); setTimeout(emit, 0); return () => { listeners = listeners.filter((l) => l !== cb) } },
  async demoUsers() { return clone(load().users) },
  async signInDemo(uid) { setSessionId(uid); emit() },
  async signOut() { setSessionId(null); emit() },
  async updateMe(patch) {
    const db = load(); const u = db.users.find((x) => x.id === getSessionId())
    if (u) { Object.assign(u, patch); persist(db) }
  },

  async getGroups() { return delay(clone(load().groups)) },
  async saveGroup(g) {
    const db = load()
    if (g.id) Object.assign(db.groups.find((x) => x.id === g.id), g)
    else db.groups.push({ ...g, id: newId() })
    persist(db)
  },
  async deleteGroup(id) { const db = load(); db.groups = db.groups.filter((g) => g.id !== id); persist(db) },

  async getTasks() { return delay(clone(load().tasks)) },
  async saveTask(t) {
    const db = load()
    const found = t.id && db.tasks.find((x) => x.id === t.id)
    if (found) Object.assign(found, t)
    else db.tasks.push({ ...t, id: t.id || newId() })
    persist(db)
  },
  async deleteTask(id) { const db = load(); db.tasks = db.tasks.filter((t) => t.id !== id); persist(db) },

  async getUsers() { return delay(clone(load().users)) },
  async saveUser(u) { const db = load(); Object.assign(db.users.find((x) => x.id === u.id), u); persist(db); emit() },
  // Removes the profile only; submissions (and so group points) stay.
  async deleteUser(id) {
    const db = load()
    db.users = db.users.filter((x) => x.id !== id)
    persist(db)
    if (getSessionId() === id) setSessionId(null)
    emit()
  },

  // Username logins. Demo mode has no passwords: signing in only needs a matching username.
  async signInStudent(username) {
    const u = load().users.find((x) => x.username === username)
    if (!u) throw Object.assign(new Error('Wrong username'), { code: 'auth/invalid-credential' })
    setSessionId(u.id); emit()
  },
  async registerStudent(name, username) {
    const db = load()
    if (db.users.some((x) => x.username === username)) throw Object.assign(new Error('Taken'), { code: 'auth/email-already-in-use' })
    const id = newId()
    db.users.push({ id, name, role: 'student', groupId: null, lang: 'en', username })
    persist(db); setSessionId(id); emit()
  },
  async resetPassword() {},
  async createLogin({ name, groupId = null, role = 'student', lang = 'en' }, base, taken = []) {
    const db = load()
    let n = 1
    while (taken.includes(usernameTry(base, n)) || !validUsername(usernameTry(base, n)) || db.users.some((x) => x.username === usernameTry(base, n))) n++
    const id = newId(), username = usernameTry(base, n)
    db.users.push({ id, name, role, groupId, lang, username })
    persist(db)
    return { id, username, password: randomPassword() } // shown once, not kept
  },
  async replaceLogin(user, base, taken) {
    const made = await this.createLogin({ name: user.name, role: user.role, groupId: user.groupId ?? null, lang: user.lang || 'en' }, base, taken)
    const db = load()
    db.subs.forEach((s) => { if (s.userId === user.id) s.userId = made.id })
    db.users = db.users.filter((x) => x.id !== user.id)
    persist(db)
    if (getSessionId() === user.id) setSessionId(null)
    emit()
    return made
  },

  async getSubmissions(year) { return delay(clone(load().subs.filter((s) => s.month.startsWith(String(year))))) },
  async addSubmission(sub, photo) {
    const db = load(); const id = newId()
    db.subs.push({ ...sub, id, hasPhoto: !!photo })
    if (photo) db.photos[id] = photo
    try { persist(db) } catch { delete db.photos[id]; persist(db) }
    return id
  },
  async reviewSubmission(id, patch) { const db = load(); Object.assign(db.subs.find((s) => s.id === id), patch); persist(db) },
  async getPhoto(id) { return load().photos[id] || null },

  async resetDemo() {
    memory = buildDemoData()
    persist(memory)
    emit()
  },
}
