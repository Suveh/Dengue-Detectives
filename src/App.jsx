import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getStore } from './data/index.js'
import { LANGS, makeT, monthName } from './i18n.js'
import { Broom } from './motion.jsx'
import { monthKeyOf } from './lib/util.js'
import { AppCtx, Icon, Logo, Modal, typingIn, useFocusTrap } from './ui.jsx'
import Login from './pages/Login.jsx'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ZoneCheck from './pages/ZoneCheck.jsx'
import Review from './pages/Review.jsx'
import Admin from './pages/Admin.jsx'
import Quiz from './pages/Quiz.jsx'
import Game from './pages/Game.jsx'

// Which pages each role sees, in menu order.
const NAV = {
  student: ['home', 'dashboard'],
  monitor: ['home', 'zone-check', 'dashboard'],
  teacher: ['approvals', 'zone-check', 'dashboard'],
  admin: ['dashboard', 'approvals', 'manage', 'zone-check'],
}
const NAV_LABEL = { home: 'home', dashboard: 'dashboard', 'zone-check': 'zoneCheck', approvals: 'review', manage: 'admin' }
const NAV_ICON = { home: 'home', dashboard: 'chart', 'zone-check': 'pin', approvals: 'checkCircle', manage: 'sliders' }
const EXTRA = ['quiz', 'game']

// Same test as isMember() in firestore.rules: a student with no group may not read any data yet.
const isMember = (me) => !!me && (me.groupId != null || ['monitor', 'teacher', 'admin'].includes(me.role))

const readLang = () => { try { return localStorage.getItem('dd-lang') || 'en' } catch { return 'en' } }
const readHash = () => location.hash.replace('#', '')

export default function App() {
  const [store, setStore] = useState(null)
  const [me, setMe] = useState(undefined) // undefined = still checking, null = signed out
  const [lang, setLangState] = useState(readLang)
  const [data, setData] = useState(null)
  const [view, setView] = useState(readHash)
  const [toast, setToast] = useState(null)
  const [failed, setFailed] = useState(false)
  const t = useMemo(() => makeT(lang), [lang])
  const month = monthKeyOf()

  useEffect(() => {
    let off = () => {}
    getStore().then((s) => { setStore(s); off = s.onUser(setMe) }).catch(() => setFailed(true))
    return () => off()
  }, [])

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => { if (me?.lang && me.lang !== lang) setLangState(me.lang) }, [me?.id]) // eslint-disable-line

  const setLang = (l) => {
    setLangState(l)
    try { localStorage.setItem('dd-lang', l) } catch { /* ignore */ }
    if (me && store) store.updateMe({ lang: l }).catch(() => {})
  }

  const member = isMember(me)
  // The latest answer, read when a load finishes: an admin may have changed this person's group meanwhile.
  const memberNow = useRef(member)
  memberNow.current = member
  const refresh = useCallback(async () => {
    if (!store || !member) return // the rules would refuse these reads
    try {
      const [groups, tasks, users, subs] = await Promise.all([
        store.getGroups(), store.getTasks(), store.getUsers(), store.getSubmissions(month.slice(0, 4)),
      ])
      if (memberNow.current) setData({ groups, tasks, users, subs })
    } catch (e) {
      // Refused because they left their group while loading: the "not in a group yet" message shows instead.
      // The refusal can arrive just before the profile change itself, so give that a moment to come in.
      if (e?.code === 'permission-denied' && memberNow.current) await new Promise((r) => setTimeout(r, 2000))
      if (!memberNow.current) return
      console.error(e)
      setFailed(true)
    }
  }, [store, month, member])

  useEffect(() => { if (member) refresh(); else setData(null) }, [me?.id, me?.role, me?.groupId, refresh]) // eslint-disable-line

  useEffect(() => {
    const on = () => setView(readHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const notify = useCallback((msg, opts = {}) => {
    setToast({ msg, id: Date.now(), ...opts })
    clearTimeout(notify.timer)
    notify.timer = setTimeout(() => setToast(null), 3200)
  }, [])

  const go = (v) => { location.hash = v; setView(v); window.scrollTo(0, 0) }
  const signOut = () => {
    history.replaceState(null, '', location.pathname + location.search)
    setView('')
    store.signOut()
  }

  const nav = me ? NAV[me.role] || NAV.student : []
  const current = nav.includes(view) || EXTRA.includes(view) ? view : nav[0]
  const ctx = { store, me, lang, setLang, t, data, refresh, month, notify, go, signOut }

  if (failed) return <Shell ctx={ctx}><div className="wrap" style={{ padding: 40 }}><p className="err">{t('error')}</p></div></Shell>
  if (!store || me === undefined) return <Shell ctx={ctx}><Loading t={t} /></Shell>
  if (!me) return <Shell ctx={ctx}><Login /></Shell>
  if (!member) {
    return (
      <Shell ctx={ctx}>
        <div className="wrap page"><div className="card notice"><Icon name="users" size={28} /><p>{t('noGroup')}</p></div></div>
      </Shell>
    )
  }

  return (
    <Shell ctx={ctx} nav={nav} current={current}>
      {!data ? <Loading t={t} /> : (
        <>
          {current === 'home' && <Home />}
          {current === 'dashboard' && <Dashboard />}
          {current === 'zone-check' && <ZoneCheck />}
          {current === 'approvals' && <Review />}
          {current === 'manage' && <Admin />}
          {current === 'quiz' && <Quiz />}
          {current === 'game' && <Game />}
        </>
      )}
      {toast && <div key={toast.id} className={'toast' + (toast.broom ? ' sweep' : '')} role="status">{toast.broom && <Broom />}{toast.msg}</div>}
    </Shell>
  )
}

function Loading({ t }) {
  return <div className="wrap" style={{ padding: '60px 16px' }}><p className="muted">{t('loading')}</p></div>
}

// The avatar is a button: it opens a small card with the person's name, role, login and a Sign out button.
// Closes on a tap outside, on Esc (focus goes back to the avatar) or after signing out.
function Account({ me, t, signOut }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])
  return (
    <div className="account" ref={box}>
      <button type="button" className="avatarbtn" aria-expanded={open} aria-controls="account-pop"
        aria-label={t('account') + ': ' + me.name} title={me.name} onClick={() => setOpen(!open)}>
        <span className="avatar" aria-hidden="true">{me.name.slice(0, 1)}</span>
      </button>
      {open && <AccountPop me={me} t={t} close={() => setOpen(false)} signOut={signOut} />}
    </div>
  )
}

// Its own component so the focus trap starts when it opens and gives focus back to the avatar when it closes.
function AccountPop({ me, t, close, signOut }) {
  const pop = useRef(null)
  useFocusTrap(pop, { onEscape: close })
  const login = me.username || me.email
  return (
    <div className="accountpop" id="account-pop" role="dialog" aria-label={t('account')} ref={pop} tabIndex={-1}>
      <span className="avatar big" aria-hidden="true">{me.name.slice(0, 1)}</span>
      <b className="accname">{me.name}</b>
      <span className="accrole">{t('role_' + me.role)}</span>
      {login && <span className="acclogin">{login}</span>}
      <button type="button" className="btn small ghost accout" onClick={() => { close(); signOut() }}>
        <Icon name="logout" size={16} />{t('signOut')}
      </button>
    </div>
  )
}

// "?" opens this list. Keys are shown as <kbd>; the words come from i18n.js.
function Shortcuts({ t, onClose }) {
  const groups = [
    [t('kbEverywhere'), [['Tab', 'Shift + Tab'], t('kbMove')], [['Enter', 'Space'], t('kbPress')], [['Esc'], t('kbClose')], [['?'], t('kbHelp')]],
    [t('quizTitle'), [['1–4', 'A–D'], t('kbQuizChoose')], [['Enter'], t('kbQuizNext')]],
    [t('gameTitle'), [['← → ↑ ↓'], t('kbGameMove')], [['Enter', 'Space'], t('kbGameTap')], [['Esc'], t('kbGameEnd')]],
  ]
  return (
    <Modal title={t('shortcuts')} onClose={onClose}>
      {groups.map(([title, ...rows]) => (
        <section key={title} className="kbgroup">
          <h3>{title}</h3>
          <dl>
            {rows.map(([keys, what]) => (
              <div key={what}><dt>{keys.map((k, i) => <span key={k}>{i > 0 && ' / '}<kbd>{k}</kbd></span>)}</dt><dd>{what}</dd></div>
            ))}
          </dl>
        </section>
      ))}
    </Modal>
  )
}

function Shell({ ctx, nav = [], current, children }) {
  const { me, lang, setLang, t, store, go, month, signOut } = ctx
  const [help, setHelp] = useState(false)

  // "?" opens the shortcuts list (not while typing, and not over another open window).
  useEffect(() => {
    const k = (e) => {
      if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey || typingIn(e.target) || document.querySelector('[aria-modal="true"]')) return
      e.preventDefault(); setHelp(true)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  // After moving to another page (or signing in), put focus on the new page's h1, so keyboard and screen
  // reader users start at the top of the content. Not on the first load: the skip link stays first.
  const want = useRef(false)
  const prev = useRef({ current, signedOut: me === null })
  useEffect(() => {
    const p = prev.current
    if (current && current !== p.current && (p.current || p.signedOut)) want.current = true
    prev.current = { current, signedOut: me === null }
  }, [current, me])
  useEffect(() => {
    if (!want.current) return
    const h = document.querySelector('main h1')
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); want.current = false }
  })
  const skip = (e) => {
    e.preventDefault() // the app uses the address hash for pages, so this link must not change it
    const target = document.querySelector('main h1') || document.querySelector('main')
    if (target) { target.tabIndex = -1; target.focus() }
  }

  return (
    <AppCtx.Provider value={ctx}>
      <a className="skiplink" href="#main" onClick={skip}>{t('skipToContent')}</a>
      <header className="top">
        <div className="wrap topbar">
          <a className="brand" href="#" onClick={(e) => { e.preventDefault(); nav[0] && go(nav[0]) }}>
            <Logo size={38} />
            <span>
              <b>Dengue Detectives</b>
              <small>{t('tagline')}</small>
            </span>
          </a>
          {/* Below 720px: brand and "who" share row 1, the language switch takes row 2 (see pages.css). */}
          <div className="seg langseg" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.id} aria-pressed={lang === l.id} onClick={() => setLang(l.id)} title={l.label}>{l.short}</button>
            ))}
          </div>
          {me && (
            <div className="who">
              <Account me={me} t={t} signOut={signOut} />
              <span className="whotext"><b>{me.name}</b><small>{t('role_' + me.role)}</small></span>
              <button className="iconbtn" onClick={signOut} aria-label={t('signOut')} title={t('signOut')}><Icon name="logout" /></button>
            </div>
          )}
        </div>
        {nav.length > 0 && (
          <nav className="wrap tabs" aria-label="Main">
            {nav.map((n) => (
              <a key={n} href={'#' + n} aria-current={current === n ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go(n) }}>
                <Icon name={NAV_ICON[n]} size={18} />{t(NAV_LABEL[n])}
              </a>
            ))}
            <span className="tabmonth">{monthName(month, lang, true)}</span>
          </nav>
        )}
      </header>
      {store?.mode === 'demo' && <div className="demobar">{t('demoBadge')}</div>}
      <main id="main" tabIndex={-1}>{children}</main>
      {/* Staff see the guide link everywhere; for others the footer only holds the wide-screen shortcuts hint. */}
      <footer className={'wrap appfoot' + (['teacher', 'admin'].includes(me?.role) ? '' : ' onlywide')}>
        {['teacher', 'admin'].includes(me?.role) && (
          <a href="./teacher-guide.html" target="_blank" rel="noopener"><Icon name="help" size={16} />{t('teacherGuide')}</a>
        )}
        {/* Only on wide screens, where a keyboard is likely. */}
        <button type="button" className="linkbtn kbhint" onClick={() => setHelp(true)}>
          {t('shortcutsHint').split('{key}').map((part, i) => <span key={i}>{i > 0 && <kbd>?</kbd>}{part}</span>)}
        </button>
      </footer>
      {help && <Shortcuts t={t} onClose={() => setHelp(false)} />}
    </AppCtx.Provider>
  )
}
