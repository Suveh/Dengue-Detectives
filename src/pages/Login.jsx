import { useEffect, useState } from 'react'
import { useApp, Icon } from '../ui.jsx'
import { cleanUsername, validUsername } from '../lib/logins.js'
import Scene from '../Scene.jsx'

export default function Login() {
  const { store, t } = useApp()
  return (
    <div className="login">
      <section className="login-hero">
        <div className="wrap login-grid">
          <div className="login-copy">
            <h1>Dengue Detectives</h1>
            <p className="lead">{t('tagline')}</p>
            <p className="muted">{t('teamwork')}</p>
          </div>
          <HeroPhoto />
        </div>
      </section>
      <div className="wrap login-body">
        {store.mode === 'demo' ? <DemoPicker /> : <SignInTabs />}
      </div>
    </div>
  )
}

const PHOTO_PAGE = 'https://www.pakutaso.com/en/20220701207post-41796.html'

// The sign-in photo (free stock photo from PAKUTASO). If it cannot load, the drawn schoolyard is shown instead.
function HeroPhoto() {
  const { t } = useApp()
  const [failed, setFailed] = useState(false)
  if (failed) return <div className="login-scene"><Scene decorative /></div>
  return (
    <figure className="login-photo">
      <img src="/hero.webp" srcSet="/hero-800.webp 800w, /hero.webp 1600w" sizes="(min-width: 860px) 60vw, 100vw"
        width="1600" height="1067" alt={t('heroAlt')} decoding="async" fetchPriority="high" onError={() => setFailed(true)} />
      <figcaption><a href={PHOTO_PAGE} target="_blank" rel="noopener noreferrer">{t('photoCredit').replace('{src}', 'PAKUTASO')}</a></figcaption>
    </figure>
  )
}

function DemoPicker() {
  const { store, t } = useApp()
  const [users, setUsers] = useState([])
  const [student, setStudent] = useState('u-g1-0')
  useEffect(() => { store.demoUsers().then(setUsers) }, [store])
  const by = (id) => users.find((u) => u.id === id)
  const students = users.filter((u) => u.role === 'student')
  // If the default student is missing (demo data changed), use the first student instead.
  useEffect(() => {
    if (users.length && !students.some((s) => s.id === student)) setStudent(students[0]?.id || '')
  }, [users]) // eslint-disable-line react-hooks/exhaustive-deps
  const people = [
    { role: 'student', icon: 'users', pick: true },
    { role: 'monitor', icon: 'pin', id: 'u-mon1' },
    { role: 'teacher', icon: 'checkCircle', id: 'u-teacher' },
    { role: 'admin', icon: 'sliders', id: 'u-admin' },
  ]
  if (!users.length) return null
  return (
    <section>
      <h2>{t('pickUser')}</h2>
      <p className="muted" style={{ margin: '6px 0 18px' }}>{t('demoIntro')}</p>
      <div className="pickgrid">
        {people.map((p) => {
          const u = p.pick ? by(student) : by(p.id)
          if (!u) return null
          return (
            <div className="card pick" key={p.role}>
              <span className="pickicon"><Icon name={p.icon} size={22} /></span>
              <h3>{t('role_' + p.role)}</h3>
              {p.pick ? (
                <select className="inp" value={student} onChange={(e) => setStudent(e.target.value)} aria-label={t('role_student')}>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              ) : <p className="muted">{u.name}</p>}
              <button className="btn" onClick={() => store.signInDemo(u.id)}>{t('signIn')} · {u.name}</button>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// Firebase error codes in plain words.
function authError(x, t, student) {
  const c = x?.code || ''
  if (c === 'auth/email-already-in-use') return student ? t('usernameTaken') : t('emailTaken')
  if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(c)) return student ? t('wrongLogin') : t('wrongEmailLogin')
  if (c === 'auth/invalid-email') return student ? t('badUsername') : t('badEmail')
  if (c === 'auth/weak-password') return t('pwShort')
  if (c === 'auth/too-many-requests') return t('tooManyTries')
  if (c === 'auth/network-request-failed') return t('networkError')
  return t('error')
}

// Two ways in: students use a username, teachers and admins use their email address.
function SignInTabs() {
  const { t } = useApp()
  const [tab, setTab] = useState(() => { try { return localStorage.getItem('dd-login-tab') || 'student' } catch { return 'student' } })
  const pick = (k) => { setTab(k); try { localStorage.setItem('dd-login-tab', k) } catch { /* private mode */ } }
  return (
    <div className="authform stack">
      <div className="seg big authtabs" role="tablist">
        <button role="tab" aria-selected={tab === 'student'} aria-pressed={tab === 'student'} onClick={() => pick('student')}>{t('role_student')}</button>
        <button role="tab" aria-selected={tab === 'staff'} aria-pressed={tab === 'staff'} onClick={() => pick('staff')}>{t('tabStaff')}</button>
      </div>
      {tab === 'student' ? <StudentForm key="s" /> : <EmailForm key="e" />}
    </div>
  )
}

function Password({ value, onChange, label, autoComplete, show, setShow }) {
  const { t } = useApp()
  return (
    <label className="field">{label}
      <span className="pwbox">
        <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} required minLength={6} autoComplete={autoComplete} />
        {setShow && (
          <button type="button" className="pwtoggle" onClick={() => setShow(!show)} aria-label={show ? t('hidePassword') : t('showPassword')} title={show ? t('hidePassword') : t('showPassword')}>
            <Icon name={show ? 'eyeOff' : 'eye'} />
          </button>
        )}
      </span>
    </label>
  )
}

function StudentForm() {
  const { store, t } = useApp()
  const [mode, setMode] = useState('in')
  const [name, setName] = useState('')
  const [user, setUser] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const u = cleanUsername(user)
    setUser(u)
    if (!validUsername(u)) return setErr(t('badUsername'))
    if (pw.length < 6) return setErr(t('pwShort'))
    if (mode === 'up' && pw !== pw2) return setErr(t('pwMismatch'))
    setErr(''); setBusy(true)
    try {
      if (mode === 'in') await store.signInStudent(u, pw)
      else await store.registerStudent(name.trim(), u, pw)
    } catch (x) { setErr(authError(x, t, true)) }
    setBusy(false)
  }
  const swap = () => { setMode(mode === 'in' ? 'up' : 'in'); setErr(''); setShowPw(false); setPw2('') }
  return (
    <form className="card stack authcard" onSubmit={submit} noValidate>
      <h2>{mode === 'in' ? t('signIn') : t('register')}</h2>
      {mode === 'up' && (
        <label className="field">{t('firstName')}
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={30} autoComplete="given-name" />
          <span className="hint">{t('nameHint')}</span>
        </label>
      )}
      <label className="field">{t('username')}
        <input value={user} onChange={(e) => setUser(e.target.value)} required maxLength={20} autoComplete="username"
          autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="email" />
        {mode === 'up' && <span className="hint">{t('usernameHint')}</span>}
      </label>
      <Password value={pw} onChange={setPw} label={t('password')} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} show={showPw} setShow={setShowPw} />
      {mode === 'up' && <Password value={pw2} onChange={setPw2} label={t('confirmPassword')} autoComplete="new-password" show={showPw} />}
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn" disabled={busy || (mode === 'up' && !name.trim())}>{mode === 'in' ? t('signIn') : t('register')}</button>
      {mode === 'in' && <p className="small muted">{t('studentForgot')}</p>}
      <p className="small muted newhere">
        {mode === 'in' ? t('newHere') : t('haveAccount')}{' '}
        <button type="button" className="linkbtn" onClick={swap}>{mode === 'in' ? t('register') : t('signIn')}</button>
      </p>
    </form>
  )
}

function EmailForm() {
  const { store, t } = useApp()
  const [info, setInfo] = useState('')
  const [mode, setMode] = useState('in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    setInfo('')
    try {
      if (mode === 'in') await store.signIn(email.trim(), pw)
      else await store.register(name.trim(), email.trim(), pw)
    } catch (x) { setErr(authError(x, t, false)) }
    setBusy(false)
  }
  const forgot = async () => {
    setErr(''); setInfo('')
    if (!email.trim()) return setErr(t('enterEmailFirst'))
    setBusy(true)
    try { await store.resetPassword(email.trim()); setInfo(t('resetSent')) } catch (x) {
      // Do not reveal whether an account exists: only a badly typed address is reported.
      if (x?.code === 'auth/invalid-email') setErr(t('badEmail'))
      else if (x?.code === 'auth/user-not-found') setInfo(t('resetSent'))
      else setErr(authError(x, t, false))
    }
    setBusy(false)
  }
  return (
    <form className="card stack authcard" onSubmit={submit}>
      <h2>{mode === 'in' ? t('signIn') : t('register')}</h2>
      {mode === 'up' && (
        <label className="field">{t('firstName')}
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={30} autoComplete="given-name" />
          <span className="hint">{t('nameHint')}</span>
        </label>
      )}
      <label className="field">{t('email')}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
      <label className="field">{t('password')}
        <span className="pwbox">
          <input type={showPw ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} required minLength={6} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
          <button type="button" className="pwtoggle" onClick={() => setShowPw(!showPw)} aria-label={showPw ? t('hidePassword') : t('showPassword')} title={showPw ? t('hidePassword') : t('showPassword')}>
            <Icon name={showPw ? 'eyeOff' : 'eye'} />
          </button>
        </span>
      </label>
      {mode === 'in' && <button type="button" className="linkbtn forgot" onClick={forgot} disabled={busy}>{t('forgotPassword')}</button>}
      {err && <p className="err" role="alert">{err}</p>}
      {info && <p className="okmsg" role="status">{info}</p>}
      <button className="btn" disabled={busy}>{mode === 'in' ? t('signIn') : t('register')}</button>
      <p className="small muted newhere">
        {mode === 'in' ? t('newHere') : t('haveAccount')}{' '}
        <button type="button" className="linkbtn" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setShowPw(false); setErr(''); setInfo('') }}>{mode === 'in' ? t('register') : t('signIn')}</button>
      </p>
    </form>
  )
}
