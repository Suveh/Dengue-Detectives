import { useState } from 'react'
import { DEFAULT_TASKS, QUIZ_TIME_DEFAULT, QUIZ_TIME_CHOICES } from '../content.js'
import { pick, LANGS } from '../i18n.js'
import { useApp, Icon, TASK_ICON, TrapBox } from '../ui.jsx'
import { usernameBase, validUsername } from '../lib/logins.js'
import LoginCards from './LoginCards.jsx'

const PROOFS = ['photo', 'checklist', 'upload', 'text']
const ROLES = ['student', 'monitor', 'teacher', 'admin']

export default function Admin() {
  const { t, store } = useApp()
  const [tab, setTab] = useState('groups')
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <div className="wrap page stack">
      <div className="spread">
        <h1>{t('admin')}</h1>
        {store.mode === 'demo' && (confirmReset
          ? <TrapBox className="row" onEscape={() => setConfirmReset(false)}><button className="btn danger small" onClick={() => { store.resetDemo(); setConfirmReset(false) }}>{t('resetDemo')}</button><button className="btn ghost small" data-autofocus onClick={() => setConfirmReset(false)}>{t('cancel')}</button></TrapBox>
          : <button className="btn ghost small" onClick={() => setConfirmReset(true)}><Icon name="undo" size={14} />{t('resetDemo')}</button>)}
      </div>
      <div className="seg big" role="tablist">
        {['groups', 'tasks', 'people'].map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{t(k)}</button>
        ))}
      </div>
      {tab === 'groups' && <Groups />}
      {tab === 'tasks' && <Tasks />}
      {tab === 'people' && <People />}
    </div>
  )
}

function useSaver() {
  const { refresh, notify, t } = useApp()
  return async (fn) => {
    try { await fn(); await refresh(); notify(t('saved')) } catch (x) { console.error(x); notify(t('error')) }
  }
}

function Groups() {
  const { data, t, store } = useApp()
  const save = useSaver()
  const [edit, setEdit] = useState(null)
  const [blocked, setBlocked] = useState(null)
  const blank = { name: '', classes: '', zone: '', zoneName: '' }
  const groups = [...data.groups].sort((a, b) => (a.zone || '').localeCompare(b.zone || ''))
  const [adding, setAdding] = useState(null) // id of the group whose "Add members" list is open
  const del = (g) => {
    if (data.subs.some((s) => s.groupId === g.id)) return setBlocked(g.id)
    save(() => store.deleteGroup(g.id))
  }
  // Students and monitors need a group to take part; teachers and admins do not.
  const waiting = data.users.filter((u) => !u.groupId && ['student', 'monitor'].includes(u.role))
  return (
    <section className="card stack">
      <div className="spread"><h2>{t('groups')}</h2><button className="btn small" onClick={() => setEdit(blank)}><Icon name="plus" size={16} />{t('addGroup')}</button></div>
      <p className={'chip ' + (waiting.length ? 'wait' : 'ok') + ' waitcount'}>
        <Icon name="users" size={14} />
        {waiting.length === 0 ? t('everyoneGrouped') : waiting.length === 1 ? t('waitingOne') : t('waitingMany').replace('{n}', waiting.length)}
      </p>
      {edit && !edit.id && <GroupForm g={edit} groups={groups} onCancel={() => setEdit(null)} onSave={(g) => { save(() => store.saveGroup(g)); setEdit(null) }} />}
      <ul className="adminlist">
        {groups.map((g) => {
          const count = data.users.filter((u) => u.groupId === g.id).length
          return (
            <li key={g.id} className="grouprow">
              {edit?.id === g.id ? <GroupForm g={edit} groups={groups} onCancel={() => setEdit(null)} onSave={(x) => { save(() => store.saveGroup(x)); setEdit(null) }} /> : (
                <>
                  <span className="zoneletter">{g.zone || '?'}</span>
                  <div className="ghead"><b>{g.name}</b>
                    <span className="small muted">{[g.classes, g.zoneName, count === 1 ? t('memberOne') : t('memberMany').replace('{n}', count)].filter(Boolean).join(' · ')}</span>
                    {blocked === g.id && <span className="err small">{t('groupHasSubs')}</span>}</div>
                  <div className="gactions">
                    <button className="iconbtn" aria-label={t('edit')} onClick={() => setEdit(g)}><Icon name="pen" size={18} /></button>
                    <button className="iconbtn" aria-label={t('delete')} onClick={() => del(g)}><Icon name="trash" size={18} /></button>
                  </div>
                  <Members g={g} waiting={waiting} open={adding === g.id} setOpen={(on) => setAdding(on ? g.id : null)} />
                </>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// A group's members as chips (× takes someone out of the group), plus a list to add people who have no group yet.
function Members({ g, waiting, open, setOpen }) {
  const { data, t, store } = useApp()
  const save = useSaver()
  const [q, setQ] = useState('')
  const [ticked, setTicked] = useState([])
  const members = data.users.filter((u) => u.groupId === g.id).sort((a, b) => a.name.localeCompare(b.name))
  const shown = waiting.filter((u) => u.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.name.localeCompare(b.name))
  const close = () => { setOpen(false); setQ(''); setTicked([]) }
  const tick = (id) => setTicked(ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked, id])
  const add = () => {
    const ids = ticked.filter((id) => waiting.some((u) => u.id === id))
    close()
    save(() => Promise.all(ids.map((id) => store.saveUser({ id, groupId: g.id }))))
  }
  return (
    <div className="gmembers">
      <ul className="mchips">
        {members.map((u) => (
          <li key={u.id} className="chip mchip">
            <b>{u.name}</b><span className="muted">{t('role_' + u.role)}</span>
            <button type="button" className="mremove" aria-label={t('removeFromGroup').replace('{name}', u.name)} title={t('removeFromGroup').replace('{name}', u.name)}
              onClick={() => save(() => store.saveUser({ id: u.id, groupId: null }))}><Icon name="x" size={14} /></button>
          </li>
        ))}
        {/* "+ Add" sits at the end of the chips and wraps with them. */}
        <li className="addchip-item">
          <button type="button" className="chip addchip" aria-label={t('addMembers')} title={t('addMembers')} aria-expanded={open}
            onClick={() => (open ? close() : setOpen(true))}><Icon name="plus" size={14} />{t('add')}</button>
          {members.length === 0 && <span className="small muted">{t('noMembers')}</span>}
        </li>
      </ul>
      {open && (
        <div className="picker">
          <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPeople')} aria-label={t('searchPeople')} />
          {waiting.length === 0 ? <p className="small muted">{t('everyoneGrouped')}</p> : (
            <ul className="picklist">
              {shown.map((u) => (
                <li key={u.id}>
                  <label><input type="checkbox" checked={ticked.includes(u.id)} onChange={() => tick(u.id)} /><b>{u.name}</b><span className="small muted">{t('role_' + u.role)}</span></label>
                </li>
              ))}
            </ul>
          )}
          <div className="row">
            <button type="button" className="btn small" disabled={ticked.length === 0} onClick={add}>{t('addToGroup')}{ticked.length > 0 && ` (${ticked.length})`}</button>
            <button type="button" className="btn ghost small" onClick={close}>{t('cancel')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

function GroupForm({ g, groups, onSave, onCancel }) {
  const { t } = useApp()
  const [v, setV] = useState(g)
  const [err, setErr] = useState(null) // 'name' or 'zone' when another group already uses it
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); if (err === k) setErr(null) }
  const submit = (e) => {
    e.preventDefault()
    const name = v.name.trim(), zone = v.zone.trim().toUpperCase()
    // Names and zone codes must be unique (ignoring upper/lower case); the group being edited does not count.
    const others = groups.filter((x) => x.id !== g.id)
    if (others.some((x) => (x.name || '').trim().toLowerCase() === name.toLowerCase())) return setErr('name')
    if (others.some((x) => (x.zone || '').trim().toUpperCase() === zone)) return setErr('zone')
    onSave({ ...v, name, zone })
  }
  return (
    <form className="inlineform" onSubmit={submit}>
      <label className="field">{t('groupName')}<input value={v.name} onChange={set('name')} required aria-invalid={err === 'name'} aria-describedby={err === 'name' ? 'group-err' : undefined} /></label>
      <label className="field">{t('classes')}<input value={v.classes} onChange={set('classes')} placeholder="6A · 7B · 8C" /></label>
      <label className="field">{t('zone')}<input value={v.zone} onChange={set('zone')} maxLength={2} required aria-invalid={err === 'zone'} aria-describedby={err === 'zone' ? 'group-err' : undefined} /></label>
      <label className="field">{t('zonePlace')}<input value={v.zoneName} onChange={set('zoneName')} placeholder="Canteen" /></label>
      {err && <p className="err formerr" id="group-err" role="alert">{err === 'name' ? t('dupGroupName') : t('dupZone').replace('{z}', v.zone.trim().toUpperCase())}</p>}
      <div className="row"><button className="btn small">{t('save')}</button><button type="button" className="btn ghost small" onClick={onCancel}>{t('cancel')}</button></div>
    </form>
  )
}

// Standard tasks in a fixed order, then custom tasks by title.
const TASK_ORDER = ['zone', 'home', 'quiz', 'game', 'poster', 'teach']
function sortTasks(tasks, lang) {
  const rank = (x) => (TASK_ORDER.includes(x.type) ? TASK_ORDER.indexOf(x.type) : TASK_ORDER.length)
  return [...tasks].sort((a, b) => rank(a) - rank(b) || pick(a.title, lang).localeCompare(pick(b.title, lang)))
}

function Tasks() {
  const { data, t, lang, store } = useApp()
  const save = useSaver()
  const [edit, setEdit] = useState(null)
  const missing = DEFAULT_TASKS.filter((d) => !data.tasks.some((x) => x.id === d.id))
  const blank = { type: 'custom', points: 5, proof: 'text', active: true, title: { en: '', si: '', ta: '' } }
  return (
    <section className="card stack">
      <div className="spread">
        <h2>{t('tasks')}</h2>
        <div className="row">
          {missing.length > 0 && <button className="btn amber small" onClick={() => save(async () => { for (const d of missing) await store.saveTask(d) })}>{t('addDefaults')}</button>}
          <button className="btn small" onClick={() => setEdit(blank)}><Icon name="plus" size={16} />{t('addTask')}</button>
        </div>
      </div>
      {edit && !edit.id && <TaskForm task={edit} onCancel={() => setEdit(null)} onSave={(x) => { save(() => store.saveTask(x)); setEdit(null) }} />}
      <ul className="adminlist tasklist">
        {sortTasks(data.tasks, lang).map((task) => (
          <li key={task.id}>
            {edit?.id === task.id ? <TaskForm task={edit} onCancel={() => setEdit(null)} onSave={(x) => { save(() => store.saveTask(x)); setEdit(null) }} /> : (
              <>
                <span className="taskicon"><Icon name={TASK_ICON[task.type] || 'checkCircle'} /></span>
                <div className="grow"><b>{pick(task.title, lang)}</b><span className="small muted">{task.points} {t('pts')} · {t('proof_' + task.proof)}{task.type === 'quiz' && <> · {quizLimitText(task, t)}</>}</span></div>
                <label className="switch"><input type="checkbox" checked={!!task.active} onChange={(e) => save(() => store.saveTask({ ...task, active: e.target.checked }))} /><span>{t('active')}</span></label>
                <button className="iconbtn" aria-label={t('edit')} onClick={() => setEdit(task)}><Icon name="pen" size={18} /></button>
                {/* Zone, quiz and game cannot be deleted: an empty space keeps the edit buttons lined up. */}
                {['quiz', 'game', 'zone'].includes(task.type)
                  ? <span className="iconspace" aria-hidden="true" />
                  : <button className="iconbtn" aria-label={t('delete')} onClick={() => save(() => store.deleteTask(task.id))}><Icon name="trash" size={18} /></button>}
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

const quizLimitText = (task, t) => {
  const s = task.timeLimitSec ?? QUIZ_TIME_DEFAULT
  return s ? t('minutesN').replace('{n}', s / 60) : t('noLimit')
}

// Where a replacement username starts: the old one without its number (nila.6a2 -> nila.6a),
// or the first name for people who signed up with an email address.
function newLoginBase(u) {
  const m = u.username && u.username.match(/^(.*[a-z])\d*$/)
  const base = (m ? m[1] : u.username || usernameBase(u.name, '')).slice(0, 18).replace(/\.+$/, '')
  return validUsername(base) ? base : usernameBase(u.name, '')
}

// Teacher-made logins: first names, one group and one class. Each gets a username like nila.6a and a
// 6-digit password; the logins are shown once on printable cards.
function AddStudents({ taken, onDone, onCancel }) {
  const { data, t, store, refresh } = useApp()
  const [groupId, setGroupId] = useState(data.groups[0]?.id || '')
  const [cls, setCls] = useState('')
  const [names, setNames] = useState('')
  const [progress, setProgress] = useState(null)
  const [err, setErr] = useState('')
  const group = data.groups.find((g) => g.id === groupId)
  const classes = (group?.classes || '').split(/[·,;/]/).map((c) => c.trim()).filter(Boolean)
  const create = async (e) => {
    e.preventDefault()
    const list = names.split('\n').map((n) => n.trim().split(/\s+/)[0]).filter(Boolean) // first names only
    if (!list.length) return setErr(t('noNames'))
    setErr('')
    const made = [], failed = [], used = taken()
    for (let i = 0; i < list.length; i++) {
      setProgress(t('creatingN').replace('{i}', i + 1).replace('{n}', list.length))
      try {
        const r = await store.createLogin({ name: list[i], groupId: groupId || null }, usernameBase(list[i], cls), used)
        used.push(r.username)
        made.push({ name: list[i], groupName: group?.name, username: r.username, password: r.password })
      } catch (x) { console.error(x); failed.push(list[i]) }
    }
    setProgress(null)
    await refresh()
    onDone({ cards: made, failed })
  }
  return (
    <form className="inlineform addstudents" onSubmit={create}>
      <label className="field">{t('group')}
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)}>
          <option value="">{t('unassigned')}</option>
          {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </label>
      <label className="field">{t('className')}
        <input value={cls} onChange={(e) => setCls(e.target.value)} maxLength={5} list="classlist" placeholder={classes[0] || '6A'} />
        <datalist id="classlist">{classes.map((c) => <option key={c} value={c} />)}</datalist>
      </label>
      <label className="field names">{t('firstNames')}
        <textarea rows={5} value={names} onChange={(e) => setNames(e.target.value)} placeholder={'Nila\nSahan\nFathima'} />
        <span className="hint">{t('nameHint')}</span>
      </label>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row">
        <button className="btn small" disabled={!!progress}><Icon name="key" size={14} />{progress || t('createLogins')}</button>
        <button type="button" className="btn ghost small" onClick={onCancel} disabled={!!progress}>{t('cancel')}</button>
      </div>
    </form>
  )
}

function TaskForm({ task, onSave, onCancel }) {
  const { t } = useApp()
  const [v, setV] = useState({ ...task, title: { ...task.title } })
  const auto = task.proof === 'auto'
  return (
    <form className="inlineform" onSubmit={(e) => { e.preventDefault(); onSave({ ...v, points: Number(v.points) }) }}>
      {LANGS.map((l) => (
        <label key={l.id} className="field">{t('titleIn')} · {l.label}
          <input value={v.title[l.id] || ''} onChange={(e) => setV({ ...v, title: { ...v.title, [l.id]: e.target.value } })} required={l.id === 'en'} />
        </label>
      ))}
      <label className="field">{t('maxPoints')}<input type="number" min="1" max={auto ? 15 : 50} value={v.points} onChange={(e) => setV({ ...v, points: e.target.value })} required /></label>
      {task.type === 'quiz' && (
        <label className="field">{t('timeLimit')}
          <select value={v.timeLimitSec ?? QUIZ_TIME_DEFAULT} onChange={(e) => setV({ ...v, timeLimitSec: Number(e.target.value) })}>
            {QUIZ_TIME_CHOICES.map((s) => <option key={s} value={s}>{s ? t('minutesN').replace('{n}', s / 60) : t('noLimit')}</option>)}
          </select>
        </label>
      )}
      {!auto && (
        <label className="field">{t('proof')}
          <select value={v.proof} onChange={(e) => setV({ ...v, proof: e.target.value })}>{PROOFS.map((p) => <option key={p} value={p}>{t('proof_' + p)}</option>)}</select>
        </label>
      )}
      <div className="row"><button className="btn small">{t('save')}</button><button type="button" className="btn ghost small" onClick={onCancel}>{t('cancel')}</button></div>
    </form>
  )
}

function People() {
  const { data, t, store, me } = useApp()
  const save = useSaver()
  const [q, setQ] = useState('')
  const [removing, setRemoving] = useState(null) // id of the person whose "Remove?" question is open
  const [renewing, setRenewing] = useState(null) // id of the person whose "New login?" question is open
  const [adding, setAdding] = useState(false)
  const [cards, setCards] = useState(null) // login cards to print: { cards, failed }
  const [busy, setBusy] = useState(false)
  const { refresh, notify } = useApp()
  const taken = () => data.users.map((u) => u.username).filter(Boolean)
  const groupName = (id) => data.groups.find((g) => g.id === id)?.name
  const renew = async (u) => {
    setRenewing(null); setBusy(true)
    try {
      const made = await store.replaceLogin(u, newLoginBase(u), taken())
      await refresh()
      setCards({ cards: [{ name: u.name, groupName: groupName(u.groupId), username: made.username, password: made.password }], failed: [] })
    } catch (x) { console.error(x); notify(t('error')) }
    setBusy(false)
  }
  const people = data.users
    .filter((u) => u.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => ROLES.indexOf(b.role) - ROLES.indexOf(a.role) || a.name.localeCompare(b.name))
  return (
    <section className="card stack">
      <div className="spread">
        <h2>{t('people')}</h2>
        <div className="row">
          <input className="inp searchbox" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPeople')} aria-label={t('searchPeople')} />
          <button className="btn small" aria-expanded={adding} onClick={() => setAdding(!adding)}><Icon name="plus" size={16} />{t('addStudents')}</button>
        </div>
      </div>
      {adding && <AddStudents taken={taken} onDone={(result) => { setAdding(false); setCards(result) }} onCancel={() => setAdding(false)} />}
      {cards && <LoginCards cards={cards.cards} failed={cards.failed} onClose={() => setCards(null)} />}
      <ul className="adminlist peoplelist">
        {people.map((u) => (
          <li key={u.id}>
            <span className="avatar" aria-hidden="true">{u.name.slice(0, 1)}</span>
            <div className="grow">
              <b>{u.name}</b>
              {u.username && <span className="small muted num">{u.username}</span>}
              {u.id !== me.id && ['student', 'monitor'].includes(u.role) && (
                <button className="linkbtn small newlogin" disabled={busy} aria-expanded={renewing === u.id} onClick={() => setRenewing(renewing === u.id ? null : u.id)}>
                  <Icon name="key" size={14} />{t('newLogin')}
                </button>
              )}
            </div>
            <select className="inp compact" value={u.role} disabled={u.id === me.id} aria-label={t('role')} onChange={(e) => save(() => store.saveUser({ id: u.id, role: e.target.value }))}>
              {ROLES.map((r) => <option key={r} value={r}>{t('role_' + r)}</option>)}
            </select>
            <select className="inp compact" value={u.groupId || ''} aria-label={t('group')} onChange={(e) => save(() => store.saveUser({ id: u.id, groupId: e.target.value || null }))}>
              <option value="">{t('unassigned')}</option>
              {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            {/* No bin on your own row: an empty space keeps the columns lined up. */}
            {u.id === me.id
              ? <span className="iconspace" aria-hidden="true" />
              : <button className="iconbtn" aria-label={t('removeName').replace('{name}', u.name)} title={t('removeName').replace('{name}', u.name)} aria-expanded={removing === u.id}
                  onClick={() => setRemoving(removing === u.id ? null : u.id)}><Icon name="trash" size={18} /></button>}
            {renewing === u.id && (
              <TrapBox className="confirmbox calm" role="group" aria-label={t('newLogin')} onEscape={() => setRenewing(null)}>
                <p>{t('newLoginConfirm').replace('{name}', u.name)}</p>
                <div className="row">
                  <button className="btn small" onClick={() => renew(u)}><Icon name="key" size={14} />{t('yesNewLogin')}</button>
                  <button className="btn ghost small" data-autofocus onClick={() => setRenewing(null)}>{t('cancel')}</button>
                </div>
              </TrapBox>
            )}
            {removing === u.id && (
              <TrapBox className="confirmbox" role="group" aria-label={t('removeName').replace('{name}', u.name)} onEscape={() => setRemoving(null)}>
                <p>{t('confirmRemove').replace('{name}', u.name)}</p>
                <div className="row">
                  <button className="btn danger small" onClick={() => { setRemoving(null); save(() => store.deleteUser(u.id)) }}><Icon name="trash" size={14} />{t('yesRemove')}</button>
                  <button className="btn ghost small" data-autofocus onClick={() => setRemoving(null)}>{t('cancel')}</button>
                </div>
              </TrapBox>
            )}
          </li>
        ))}
      </ul>
      <p className="small muted">{t('removeNote')}</p>
    </section>
  )
}
