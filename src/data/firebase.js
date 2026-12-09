// Live mode: Firebase Authentication + Cloud Firestore (free Spark plan).
// Photos are stored as small compressed images in their own "photos" collection,
// so the app does not need Cloud Storage (which requires the paid Blaze plan).
import { initializeApp } from 'firebase/app'
import {
  getAuth, initializeAuth, inMemoryPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut as fbSignOut, updateProfile, sendPasswordResetEmail, connectAuthEmulator,
} from 'firebase/auth'
import { usernameToEmail, usernameTry, randomPassword, validUsername, STUDENT_DOMAIN } from '../lib/logins.js'
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, query, where, onSnapshot,
  connectFirestoreEmulator,
} from 'firebase/firestore'

export function createFirebaseStore(config) {
  const app = initializeApp(config)
  const auth = getAuth(app)
  const db = getFirestore(app)
  // For local testing only: `VITE_FIREBASE_EMULATORS=1 npm run dev` uses the Firebase emulators, not the real project.
  if (import.meta.env.VITE_FIREBASE_EMULATORS) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  const isStudentLogin = (u) => (u.email || '').endsWith('@' + STUDENT_DOMAIN)
  // While an account is being made here, wait for its profile before checking it (no half-made profile).
  let registering = null
  // A second, private copy of Firebase that creates student logins, so the admin stays signed in.
  // It keeps its sign-in in memory only and signs out straight after each new account.
  let maker = null
  const makerAuth = () => {
    if (!maker) {
      maker = initializeAuth(initializeApp(config, 'login-maker'), { persistence: inMemoryPersistence })
      if (import.meta.env.VITE_FIREBASE_EMULATORS) connectAuthEmulator(maker, 'http://127.0.0.1:9099', { disableWarnings: true })
    }
    return maker
  }
  // Makes a login from `base` (nila.6a, then nila.6a2, …) and its profile. Returns the username and password,
  // which are shown once on a login card and never stored.
  const makeLogin = async (profile, base, taken = []) => {
    const password = randomPassword()
    for (let n = 1; n <= 99; n++) {
      const username = usernameTry(base, n)
      if (taken.includes(username) || !validUsername(username)) continue
      let cred
      try { cred = await createUserWithEmailAndPassword(makerAuth(), usernameToEmail(username), password) } catch (e) {
        if (e.code === 'auth/email-already-in-use') continue
        throw e
      }
      try {
        await setDoc(doc(db, 'users', cred.user.uid), { ...profile, username })
      } finally { await fbSignOut(makerAuth()) }
      return { id: cred.user.uid, username, password }
    }
    throw new Error('No free username')
  }
  const all = async (name) => (await getDocs(collection(db, name))).docs.map((d) => ({ id: d.id, ...d.data() }))

  return {
    mode: 'firebase',
    // Follows the signed-in person's own profile live, so a new group or role
    // (set by an admin on another device) shows up without reloading the page.
    onUser(cb) {
      let stopProfile = () => {}
      const stopAuth = onAuthStateChanged(auth, async (fbUser) => {
        stopProfile() // stop following the previous person before anything else
        stopProfile = () => {}
        if (!fbUser) return cb(null)
        const ref = doc(db, 'users', fbUser.uid)
        if (registering) await registering.catch(() => {})
        if (!(await getDoc(ref)).exists()) {
          // A username login without a profile was replaced ("New login") or removed: it may not come back.
          if (isStudentLogin(fbUser)) { await fbSignOut(auth); return }
          // First sign-in with an email: every new account starts as a student without a group.
          await setDoc(ref, { name: fbUser.displayName || 'Student', role: 'student', groupId: null, lang: 'en' })
        }
        if (auth.currentUser?.uid !== fbUser.uid) return // signed out or switched while we waited
        stopProfile = onSnapshot(ref,
          (snap) => {
            if (snap.exists()) cb({ id: fbUser.uid, ...snap.data(), email: isStudentLogin(fbUser) ? null : fbUser.email })
            // An admin removed this person: sign them out. If they sign in again, they start as a new student.
            else if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) fbSignOut(auth)
          },
          (err) => console.error('Profile listener stopped:', err))
      })
      return () => { stopAuth(); stopProfile() }
    },
    async signIn(email, password) { await signInWithEmailAndPassword(auth, email, password) },
    async register(name, email, password, extra = {}) {
      registering = (async () => {
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(cred.user, { displayName: name })
        await setDoc(doc(db, 'users', cred.user.uid), { name, role: 'student', groupId: null, lang: 'en', ...extra })
      })()
      try { await registering } finally { registering = null }
    },
    // Students sign in and sign up with a username.
    async signInStudent(username, password) {
      const cred = await signInWithEmailAndPassword(auth, usernameToEmail(username), password)
      // An old login (replaced or removed) is refused like a wrong password.
      if (!(await getDoc(doc(db, 'users', cred.user.uid))).exists()) {
        await fbSignOut(auth)
        throw Object.assign(new Error('No profile'), { code: 'auth/invalid-credential' })
      }
    },
    async registerStudent(name, username, password) { await this.register(name, usernameToEmail(username), password, { username }) },
    async resetPassword(email) { await sendPasswordResetEmail(auth, email) },
    // Admin: new student (or zone leader) logins.
    async createLogin({ name, groupId = null, role = 'student', lang = 'en' }, base, taken) {
      return makeLogin({ name, role, groupId, lang }, base, taken)
    },
    // Admin: a forgotten password. A new login gets the same name, role, group and language and the person's
    // submissions, then the old profile is removed (the old username stops working for this person).
    async replaceLogin(user, base, taken) {
      const made = await makeLogin({ name: user.name, role: user.role, groupId: user.groupId ?? null, lang: user.lang || 'en' }, base, taken)
      const subs = await getDocs(query(collection(db, 'submissions'), where('userId', '==', user.id)))
      for (const d of subs.docs) await updateDoc(d.ref, { userId: made.id })
      await deleteDoc(doc(db, 'users', user.id))
      return made
    },
    async signOut() { await fbSignOut(auth) },
    async updateMe(patch) { if (auth.currentUser) await updateDoc(doc(db, 'users', auth.currentUser.uid), patch) },

    getGroups: () => all('groups'),
    async saveGroup({ id, ...g }) { id ? await setDoc(doc(db, 'groups', id), g, { merge: true }) : await addDoc(collection(db, 'groups'), g) },
    async deleteGroup(id) { await deleteDoc(doc(db, 'groups', id)) },

    getTasks: () => all('tasks'),
    async saveTask({ id, ...t }) { id ? await setDoc(doc(db, 'tasks', id), t, { merge: true }) : await addDoc(collection(db, 'tasks'), t) },
    async deleteTask(id) { await deleteDoc(doc(db, 'tasks', id)) },

    getUsers: () => all('users'),
    async saveUser({ id, ...u }) { await updateDoc(doc(db, 'users', id), u) },
    // Removes the profile only. Submissions keep their userName, so group points do not change.
    async deleteUser(id) { await deleteDoc(doc(db, 'users', id)) },

    async getSubmissions(year) {
      const q = query(collection(db, 'submissions'), where('year', '==', Number(year)))
      return (await getDocs(q)).docs.map((d) => ({ id: d.id, ...d.data() }))
    },
    async addSubmission(sub, photo) {
      const ref = await addDoc(collection(db, 'submissions'), { ...sub, year: Number(sub.month.slice(0, 4)), hasPhoto: !!photo })
      if (photo) await setDoc(doc(db, 'photos', ref.id), { data: photo, userId: sub.userId })
      return ref.id
    },
    async reviewSubmission(id, patch) { await updateDoc(doc(db, 'submissions', id), patch) },
    async getPhoto(id) { const s = await getDoc(doc(db, 'photos', id)); return s.exists() ? s.data().data : null },
  }
}
