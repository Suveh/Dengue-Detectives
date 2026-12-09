import { useState } from 'react'
import { pick } from '../i18n.js'
import { compressImage, dateKeyOf } from '../lib/util.js'
import { useApp, Icon, Modal } from '../ui.jsx'

// Proof for a task that the teacher-in-charge approves: a note and, if wanted, a photo of the place.
export default function SubmitModal({ task, onClose }) {
  const { store, me, t, lang, month, refresh, notify } = useApp()
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const choose = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try { setPhoto(await compressImage(f)) } catch (x) { setErr(x.message) }
  }

  const send = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    try {
      await store.addSubmission({
        taskId: task.id, taskType: task.type, groupId: me.groupId, userId: me.id, userName: me.name,
        month, year: Number(month.slice(0, 4)), date: dateKeyOf(), createdAt: Date.now(),
        note: note.trim(), status: 'pending', points: 0, reviewedBy: null,
      }, photo)
      await refresh()
      notify(t('sent'))
      onClose()
    } catch (x) {
      console.error(x)
      setErr(t('error'))
      setBusy(false)
    }
  }

  return (
    <Modal title={pick(task.title, lang)} onClose={onClose}>
      <form className="stack" onSubmit={send}>
        <p className="small muted">{task.points} {t('pts')} · {t('proof_' + task.proof)}</p>
        <label className="field">{t('note')}
          <textarea value={note} onChange={(e) => setNote(e.target.value)} required maxLength={500} />
        </label>
        <div className="field">
          <span>{t('photo')} <span className="hint">({t('optional')})</span></span>
          {photo ? (
            <div className="stack">
              <img className="preview" src={photo} alt="" />
              <button type="button" className="btn ghost small" onClick={() => setPhoto(null)}><Icon name="trash" size={16} />{t('removePhoto')}</button>
            </div>
          ) : (
            <label className="upload">
              <Icon name="camera" size={22} />
              <span>{t('photo')}</span>
              <input type="file" accept="image/*" capture="environment" onChange={choose} />
            </label>
          )}
          <span className="hint safe-note"><Icon name="heart" size={14} /> {t('photoRule')}</span>
        </div>
        {err && <p className="err">{err}</p>}
        <div className="row">
          <button className="btn" disabled={busy || !note.trim()}>{t('send')}</button>
          <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
        </div>
      </form>
    </Modal>
  )
}
