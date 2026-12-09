// Printable login cards for students: 8 to an A4 page. The passwords exist only here, in memory,
// until this screen is closed. They are never saved.
import { createPortal } from 'react-dom'
import { makeT } from '../i18n.js'
import { useRef } from 'react'
import { useApp, Icon, useFocusTrap } from '../ui.jsx'

const HOW = ['en', 'si', 'ta'].map((l) => ({ lang: l, text: makeT(l)('cardHowTo') }))

export default function LoginCards({ cards, failed = [], onClose }) {
  const { t } = useApp()
  const site = location.host
  // Focus stays on this sheet while it is open. Esc does NOT close it on purpose: the passwords exist only
  // here, so closing by accident would lose them. Use the Close button.
  const box = useRef(null)
  useFocusTrap(box)
  return createPortal(
    <div className="printroot" role="dialog" aria-modal="true" aria-label={t('loginCards')} ref={box} tabIndex={-1}>
      <div className="cardsbar noprint">
        <div className="wrap stack">
          <div className="spread">
            <h2>{t('loginCards')} <span className="muted num">({cards.length})</span></h2>
            <div className="row">
              <button className="btn" onClick={() => window.print()}><Icon name="clipboard" size={16} />{t('printCards')}</button>
              <button className="btn ghost" onClick={onClose}><Icon name="x" size={16} />{t('close')}</button>
            </div>
          </div>
          <p className="cardsnote"><Icon name="help" size={16} /> {t('cardsNote')}</p>
          {failed.length > 0 && <p className="err" role="alert">{t('someFailed').replace('{names}', failed.join(', '))}</p>}
        </div>
      </div>
      <div className="logincards">
        {cards.map((c) => (
          <article key={c.username} className="logincard">
            <header><b>{c.name}</b><span>{c.groupName || '—'}</span></header>
            <dl>
              <div><dt>{t('username')}</dt><dd>{c.username}</dd></div>
              <div><dt>{t('password')}</dt><dd>{c.password}</dd></div>
            </dl>
            <p className="cardsite">{t('website')}: <b>{site}</b></p>
            <ol className="howto">{HOW.map((h) => <li key={h.lang} lang={h.lang}>{h.text}</li>)}</ol>
          </article>
        ))}
      </div>
    </div>,
    document.body,
  )
}
