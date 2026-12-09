import { useEffect, useState } from 'react'
import { compressImage, dateKeyOf, daysBetween } from '../lib/util.js'
import { useApp, Icon, StatusChip } from '../ui.jsx'

// Zone leaders (role "monitor") log the weekly check of each zone. The teacher-in-charge approves it.
export default function ZoneCheck() {
  const { store, me, data, t, refresh, notify, go } = useApp()
  const groups = [...data.groups].sort((a, b) => (a.zone || '').localeCompare(b.zone || ''))
  const today = dateKeyOf()
  const [groupId, setGroupId] = useState(groups[0]?.id || '')
  const [date, setDate] = useState(today)
  const [found, setFound] = useState(0)
  const [cleared, setCleared] = useState(0)
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  // Groups can arrive or change after the page opens (or the chosen one can be deleted):
  // keep a zone that still exists selected.
  const groupIds = groups.map((g) => g.id).join(',')
  useEffect(() => {
    if (!groups.some((g) => g.id === groupId)) setGroupId(groups[0]?.id || '')
  }, [groupIds, groupId]) // eslint-disable-line react-hooks/exhaustive-deps

  const zoneSubs = data.subs.filter((s) => s.taskType === 'zone' && s.status !== 'rejected')
  const lastCheck = (gid) => zoneSubs.filter((s) => s.groupId === gid).map((s) => s.date).sort().pop() || null
  const mine = data.subs.filter((s) => s.taskType === 'zone' && s.userId === me.id).sort((a, b) => b.createdAt - a.createdAt).slice(0, 8)
  const task = data.tasks.find((x) => x.type === 'zone')

  const choose = async (e) => {
    const f = e.target.files?.[0]
    if (f) try { setPhoto(await compressImage(f)) } catch (x) { setErr(x.message) }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (Number(cleared) > Number(found)) return setErr(t('clearedMoreThanFound'))
    setBusy(true); setErr('')
    const g = data.groups.find((x) => x.id === groupId)
    try {
      await store.addSubmission({
        taskId: task?.id || 'zone', taskType: 'zone', groupId, userId: me.id, userName: me.name,
        month: date.slice(0, 7), year: Number(date.slice(0, 4)), date, createdAt: Date.now(),
        zone: g.zone, spotsFound: Number(found), spotsCleared: Number(cleared), note: note.trim(),
        status: 'pending', points: 0, reviewedBy: null,
      }, photo)
      await refresh()
      notify(t('sent'), { broom: true })
      setFound(0); setCleared(0); setNote(''); setPhoto(null)
    } catch (x) { console.error(x); setErr(t('error')) }
    setBusy(false)
  }

  const head = (
    <div>
      <h1>{t('zoneCheck')}</h1>
      <p className="muted" style={{ marginTop: 6 }}>{t('weeklyRule')}</p>
    </div>
  )

  // No groups means no zones, so there is nothing to log yet.
  if (!groups.length) {
    return (
      <div className="wrap page stack">
        {head}
        <div className="card stack">
          <div className="notice"><Icon name="pin" size={28} /><p>{t('noZones')}</p></div>
          {me.role === 'admin' && (
            <div><button type="button" className="btn" onClick={() => go('manage')}><Icon name="sliders" size={18} />{t('admin')}</button></div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="wrap page stack">
      {head}

      <section>
        <h2 className="sectiontitle">{t('zoneStatus')}</h2>
        <div className="zonegrid">
          {groups.map((g) => {
            const last = lastCheck(g.id)
            const days = last ? daysBetween(last, today) : null
            const due = days === null || days >= 7
            return (
              <button key={g.id} className={'zonecard' + (due ? ' due' : '') + (groupId === g.id ? ' sel' : '')} onClick={() => setGroupId(g.id)} aria-pressed={groupId === g.id}>
                <span className="zoneletter">{g.zone}</span>
                <span className="zonetext"><b>{g.zoneName}</b><span className="small">{g.name}</span>
                  <span className="small">{last ? `${t('checkedOn')} ${last}` : t('never')}{due ? ' · ' + t('due') : ''}</span></span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="grid2">
        <form className="card stack" onSubmit={submit}>
          <h2>{t('logCheck')}</h2>
          <div className="formrow">
            <label className="field">{t('zone')}
              <select value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.zone} · {g.zoneName} ({g.name})</option>)}
              </select>
            </label>
            <label className="field">{t('date')}<input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} required /></label>
          </div>
          <div className="formrow">
            <Counter label={t('spotsFound')} value={found} set={setFound} />
            <Counter label={t('spotsCleared')} value={cleared} set={setCleared} />
          </div>
          <label className="field">{t('note')}<textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></label>
          <div className="field">
            <span>{t('photo')} <span className="hint">({t('optional')})</span></span>
            {photo ? (
              <div className="stack"><img className="preview" src={photo} alt="" /><button type="button" className="btn ghost small" onClick={() => setPhoto(null)}>{t('removePhoto')}</button></div>
            ) : (
              <label className="upload"><Icon name="camera" size={22} /><span>{t('photo')}</span><input type="file" accept="image/*" capture="environment" onChange={choose} /></label>
            )}
            <span className="hint safe-note"><Icon name="heart" size={14} /> {t('photoRule')}</span>
          </div>
          {err && <p className="err">{err}</p>}
          <button className="btn" disabled={busy || !groupId}>{t('send')}</button>
        </form>

        <section className="card">
          <h2>{t('yourLogs')}</h2>
          {mine.length === 0 ? <p className="muted">{t('noneYet')}</p> : (
            <ul className="feed">
              {mine.map((s) => (
                <li key={s.id}>
                  <span className="zoneletter sm">{s.zone}</span>
                  <div className="feedmain"><span>{s.date}</span><span className="small muted num">{s.spotsCleared}/{s.spotsFound} {t('spotsCleared').toLowerCase()}</span></div>
                  <StatusChip status={s.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function Counter({ label, value, set }) {
  const v = Number(value) || 0
  return (
    <div className="field">
      <span>{label}</span>
      <div className="counter">
        <button type="button" onClick={() => set(Math.max(0, v - 1))} aria-label="−">−</button>
        <input type="number" inputMode="numeric" min="0" max="99" value={value} onChange={(e) => set(e.target.value === '' ? '' : Math.max(0, Math.min(99, Number(e.target.value))))} aria-label={label} />
        <button type="button" onClick={() => set(Math.min(99, v + 1))} aria-label="+">+</button>
      </div>
    </div>
  )
}
