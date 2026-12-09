// The pictures for the "Spot the breeding site" game (and the sign-in page when its photo cannot load).
// Three scenes, ten objects each. Every object is drawn in one of two states: `breed` (holds standing water)
// or `safe` (the same thing made safe). Which objects breed is chosen per round (makeRound in content.js).
import { GAME_SCENES, SHOWCASE_ROUND } from './content.js'

// Where each object stands, in picture units (the picture is 800 × 500). Objects on the ground use a grid:
// row 1 at y 355 (x 70, 230, 390, 550, 710) and row 2 at y 458 (x 150, 310, 470, 630). Every centre is at
// least 130 units from every other one: about 56px on a 375px phone, so tap areas never overlap.
const LAYOUT = {
  school: { gutter: [415, 137], tank: [600, 225], bin: [70, 355], tyre: [230, 355], pot: [390, 355], drum: [550, 355], coconut: [710, 355], can: [150, 458], cup: [310, 458], bucket: [470, 458] },
  garden: { gutter: [250, 150], tank: [575, 215], claypot: [70, 355], tyre: [230, 355], bamboo: [390, 355], pot: [550, 355], coconut: [710, 355], bucket: [150, 458], can: [310, 458], drum: [470, 458] },
  canteen: { gutter: [560, 122], actray: [180, 225], pot: [70, 355], bin: [230, 355], drum: [390, 355], cup: [550, 355], coconut: [710, 355], can: [150, 458], drain: [310, 458], bucket: [470, 458] },
}

// Radius of each object's ring (and its round tap area).
const R = { tyre: 58, gutter: 52, pot: 50, cup: 36, coconut: 36, bucket: 44, tank: 58, bin: 42, drum: 46, can: 32, drain: 58, bamboo: 42, claypot: 44, actray: 46 }

// Every item can be tapped within at least this distance of its centre (52 units is about 22px on a 375px
// phone, so a 44px tap area). Where two reaches overlap, the nearer object wins.
const REACH = 52

export default function Scene({ decorative = false, round = SHOWCASE_ROUND, marks = {}, onTap, labels = {}, disabled = false }) {
  const scene = GAME_SCENES.find((s) => s.id === round.sceneId) || GAME_SCENES[0]
  const pos = LAYOUT[scene.id]
  // A tap on empty picture near a small item counts for that item.
  const tapNear = (e) => {
    if (decorative || disabled || !onTap || e.target.closest('.hot')) return
    const svg = e.currentTarget
    const pt = svg.createSVGPoint()
    pt.x = e.clientX; pt.y = e.clientY
    const p = pt.matrixTransform(svg.getScreenCTM().inverse())
    let best = null
    for (const id of scene.items) {
      const [cx, cy] = pos[id]
      const d = Math.hypot(p.x - cx, p.y - cy), reach = Math.max(R[id], REACH)
      if (d <= reach && (!best || d - reach < best.score)) best = { id, score: d - reach }
    }
    if (best) onTap(best.id)
  }
  // Reading order for the arrow keys: top row first, left to right (rows are about 50 picture units apart).
  const order = [...scene.items].sort((a, b) => Math.round(pos[a][1] / 50) - Math.round(pos[b][1] / 50) || pos[a][0] - pos[b][0])
  const arrow = (e, id) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return false
    e.preventDefault()
    const next = order[(order.indexOf(id) + step + order.length) % order.length] // wraps around
    e.currentTarget.ownerSVGElement.querySelector(`.hot[data-id="${next}"]`)?.focus()
    return true
  }
  const item = (id) => {
    const [cx, cy] = pos[id], r = R[id]
    const drawing = <g transform={`translate(${cx} ${cy})`}><Thing kind={id} wet={!!round.breeds[id]} /></g>
    if (decorative) return <g key={id}>{drawing}</g>
    const press = () => !disabled && onTap && onTap(id)
    return (
      <g key={id} className={'hot' + (disabled ? ' off' : '') + (marks[id] ? ' ' + marks[id] : '')} role="button" tabIndex={disabled ? -1 : 0} aria-label={labels[id]}
        data-id={id} data-order={order.indexOf(id)} onClick={press}
        onKeyDown={(e) => { if (!disabled && arrow(e, id)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press() } }}>
        {drawing}
        <circle cx={cx} cy={cy} r={r} fill="transparent" />
        <Mark state={marks[id]} cx={cx} cy={cy} r={r} />
      </g>
    )
  }
  const Back = BACKGROUNDS[scene.id]
  return (
    <svg viewBox="0 0 800 500" className="scene" data-scene={scene.id} role={decorative ? 'img' : 'group'} aria-label={decorative ? 'A school building and yard' : undefined} onClick={tapNear}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3f2" /><stop offset="1" stopColor="#e9f6f0" /></linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbefd6" /><stop offset="1" stopColor="#ecd8b4" /></linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8cc6e3" /><stop offset="1" stopColor="#3f86ad" /></linearGradient>
      </defs>
      <Back />
      {scene.items.map(item)}
    </svg>
  )
}

// ---- Backgrounds -------------------------------------------------------------------------------------------

const Sky = () => (<>
  <rect width="800" height="500" fill="url(#sky)" />
  <circle cx="700" cy="70" r="34" fill="#ffe39a" />
  <path d="M0 260 Q160 200 330 250 T800 230 V320 H0z" fill="#a9d39a" />
</>)

const Palm = ({ x, base = 392 }) => (<>
  <path d={`M${x} ${base} Q${x - 14} ${base - 112} ${x + 6} ${base - 216}`} stroke="#8a6a44" strokeWidth="16" fill="none" strokeLinecap="round" />
  {[[-80, 10], [-50, -30], [0, -45], [55, -25], [85, 15], [30, 30], [-30, 34]].map(([dx, dy], i) => (
    <path key={i} d={`M${x + 6} ${base - 216} Q${x + 6 + dx * 0.5} ${base - 216 + dy - 30} ${x + 6 + dx} ${base - 216 + dy + 20}`} stroke="#3f8a3a" strokeWidth="12" fill="none" strokeLinecap="round" />
  ))}
  <circle cx={x - 2} cy={base - 206} r="9" fill="#7a5a2a" /><circle cx={x + 13} cy={base - 204} r="9" fill="#6b4d22" />
</>)

const Window = ({ x, y }) => (
  <g><rect x={x} y={y} width="44" height="56" rx="4" fill="#5b8fa8" /><rect x={x + 3} y={y + 3} width="38" height="50" rx="3" fill="#9ccbe0" /><path d={`M${x + 22} ${y + 3}v50M${x + 3} ${y + 28}h38`} stroke="#5b8fa8" strokeWidth="3" /></g>
)

function SchoolBack() {
  return (<>
    <Sky />
    <rect y="300" width="800" height="200" fill="#9ccc7e" />
    <path d="M0 330 Q400 300 800 340 V500 H0z" fill="#d9c79e" />
    <path d="M0 360 Q400 330 800 372" stroke="#cbb88d" strokeWidth="3" fill="none" />
    <rect x="70" y="136" width="400" height="168" fill="url(#wall)" />
    <rect x="70" y="290" width="400" height="14" fill="#c9b18a" />
    <polygon points="48,138 492,138 444,82 96,82" fill="#b5552f" />
    <polygon points="96,82 444,82 436,74 104,74" fill="#97432a" />
    {[105, 185, 345, 410].map((x) => <Window key={x} x={x} y={168} />)}
    <rect x="250" y="200" width="56" height="104" rx="4" fill="#7a4a2a" />
    <circle cx="296" cy="254" r="3" fill="#f2b035" />
    <rect x="226" y="150" width="104" height="26" rx="5" fill="#1a6b60" />
    <text x="278" y="168" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">SCHOOL</text>
    <rect x="48" y="134" width="444" height="9" rx="3" fill="#8a8f93" />
    <Palm x={770} base={330} />
  </>)
}

function GardenBack() {
  return (<>
    <Sky />
    <rect y="296" width="800" height="204" fill="#8fc46f" />
    {/* fence */}
    <rect x="400" y="262" width="400" height="8" fill="#c9a77a" /><rect x="400" y="284" width="400" height="8" fill="#c9a77a" />
    {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${412 + i * 24} 300v-56l6-8 6 8v56z`} fill="#e2c597" />)}
    {/* house */}
    <rect x="40" y="156" width="340" height="146" fill="#f6e7c8" />
    <polygon points="22,158 398,158 330,92 90,92" fill="#a8452c" />
    <path d="M60 140h300M78 122h264M96 106h228" stroke="#8f3a25" strokeWidth="3" />
    <rect x="22" y="152" width="376" height="8" rx="3" fill="#8a8f93" />
    <Window x={70} y={190} /><Window x={300} y={190} />
    <rect x="170" y="200" width="60" height="102" rx="4" fill="#3f6f8a" /><circle cx="220" cy="254" r="3" fill="#f2b035" />
    <path d="M150 302h100v8H150z" fill="#c9b18a" />
    {/* flower bed and path */}
    <path d="M0 330 Q300 318 800 336 V346 Q300 328 0 342z" fill="#7a5a3a" opacity=".35" />
    <path d="M200 310 Q230 400 170 500 H250 Q300 400 250 310z" fill="#d9c79e" />
    <Palm x={760} base={318} />
    {/* banana plant */}
    <path d="M690 300v-70" stroke="#6b8f3a" strokeWidth="8" />
    <path d="M690 236q-40-20-60 10q30-4 60-10zM690 236q40-24 64 4q-34-2-64-4zM690 250q-30-30-50-60q40 18 50 60z" fill="#5fa046" />
  </>)
}

function CanteenBack() {
  return (<>
    <rect width="800" height="500" fill="url(#sky)" />
    {/* building wall and corridor roof */}
    <rect x="0" y="96" width="800" height="214" fill="url(#wall)" />
    <rect x="0" y="80" width="800" height="36" fill="#1a6b60" />
    <rect x="0" y="114" width="800" height="6" fill="#145a50" />
    {/* canteen hatch and sign */}
    <rect x="300" y="160" width="190" height="96" rx="6" fill="#7a4a2a" />
    <rect x="308" y="168" width="174" height="70" rx="4" fill="#f7d9a4" />
    {[[330, '#e0567a'], [370, '#f2b035'], [410, '#5aa6cc'], [450, '#7fb65a']].map(([x, c]) => <rect key={x} x={x} y="214" width="24" height="24" rx="4" fill={c} />)}
    <rect x="300" y="244" width="190" height="14" rx="3" fill="#5c3720" />
    <rect x="325" y="132" width="140" height="24" rx="5" fill="#b5552f" />
    <text x="395" y="149" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">CANTEEN</text>
    {/* notice board and door */}
    <rect x="560" y="160" width="120" height="78" rx="4" fill="#c9a77a" />
    {[[572, 172, '#fff'], [618, 168, '#fdf1d6'], [586, 204, '#e6f1ee'], [636, 204, '#fff']].map(([x, y, c], i) => <rect key={i} x={x} y={y} width="36" height="26" fill={c} />)}
    <rect x="720" y="170" width="60" height="140" rx="4" fill="#3f6f8a" />
    {/* pillars */}
    {[20, 270, 520, 700].map((x) => <rect key={x} x={x} y="116" width="16" height="194" fill="#e8d3ad" />)}
    {/* floor tiles */}
    <rect y="300" width="800" height="200" fill="#d8d1c2" />
    <rect y="300" width="800" height="10" fill="#bfb6a4" />
    {Array.from({ length: 9 }, (_, i) => <path key={'v' + i} d={`M${i * 100} 310 L${i * 100 - 40 + i * 10} 500`} stroke="#c4bba9" strokeWidth="2" />)}
    {[350, 400, 450].map((y) => <path key={y} d={`M0 ${y}H800`} stroke="#c4bba9" strokeWidth="2" />)}
  </>)
}

const BACKGROUNDS = { school: SchoolBack, garden: GardenBack, canteen: CanteenBack }

// ---- Objects ---------------------------------------------------------------------------------------------
// Each is drawn around its own centre (0, 0). `wet` = the breeding state. Standing water has the class
// "water", so it drains away when the object is found (see .hot.found .water in pages.css).

const W = (props) => <ellipse fill="url(#water)" className="water" {...props} />
const SAND = '#e3cf9a'

function Thing({ kind, wet }) {
  switch (kind) {
    case 'tyre': return (<>
      <ellipse cy="10" rx="58" ry="22" fill="#1f1f1f" />
      <ellipse rx="58" ry="22" fill="#2e2e2e" />
      {wet ? <><W rx="34" ry="11" /><ellipse cx="-10" cy="-3" rx="10" ry="2.5" fill="#cfe8f4" className="water" /></>
        : <><ellipse rx="34" ry="11" fill="#3b332b" />{[-38, -13, 13, 38].map((x) => <circle key={x} cx={x} cy={x === -38 || x === 38 ? 16 : 23} r="3.6" fill="#d9c79e" />)}</>}
    </>)
    case 'bucket': return wet ? (<>
      <path d="M-24-16h48l-6 40h-36z" fill="#2f7fc1" /><ellipse cy="-16" rx="24" ry="7" fill="#1f5e93" />
      <W cy="-14" rx="20" ry="5" />
      <path d="M-22-14q22-32 44 0" stroke="#1f5e93" strokeWidth="3" fill="none" />
    </>) : (<>
      <path d="M-20 20h40l-6-36h-28z" fill="#2f7fc1" /><rect x="-24" y="18" width="48" height="6" rx="3" fill="#1f5e93" />
      <path d="M-12-16q12-14 24 0" stroke="#1f5e93" strokeWidth="3" fill="none" />
    </>)
    case 'pot': return (<>
      <path d="M-28-24h56l-8 44h-40z" fill="#c0643a" /><rect x="-32" y="-30" width="64" height="9" rx="3" fill="#a85230" />
      <path d="M0-28c-4-26-20-34-30-40M0-28c2-24 14-36 28-42M0-28c0-20-2-34 0-46" stroke="#3f8a3a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="-28" cy="-70" r="7" fill="#e0567a" /><circle cx="28" cy="-72" r="7" fill="#f2b035" /><circle cy="-76" r="7" fill="#e0567a" />
      <ellipse cy="24" rx="42" ry="10" fill="#8a3e22" />
      {wet ? <W cy="22" rx="35" ry="6" />
        : <><ellipse cy="22" rx="35" ry="6" fill={SAND} />{[-24, -10, 6, 20].map((x, i) => <circle key={x} cx={x} cy={21 + (i % 2) * 2} r="1.4" fill="#b9a26c" />)}</>}
    </>)
    case 'coconut': return wet ? (<>
      <path d="M-24-2a24 18 0 0 0 48 0z" fill="#6b4d22" />
      <ellipse cy="-2" rx="24" ry="7" fill="#4e3818" /><W cy="-1" rx="19" ry="5" />
    </>) : (<>
      <ellipse cy="14" rx="27" ry="5" fill="rgb(0 0 0 / .15)" />
      <path d="M-24 12a24 22 0 0 1 48 0z" fill="#6b4d22" />
      <path d="M-14 4q6-10 14-12M4 0q6-6 12-4M-6 10q4-6 10-6" stroke="#4e3818" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>)
    case 'tank': return (<>
      <rect x="-32" y="36" width="64" height="36" fill="#7b7f83" /><path d="M-28 36v36M28 36v36" stroke="#5f6367" strokeWidth="4" />
      <path d="M-40-36h80v72a40 10 0 0 1-80 0z" fill="#2f3438" />
      <ellipse cy="-36" rx="40" ry="11" fill="#454b50" />
      <path d="M-34-18v48" stroke="#4b5156" strokeWidth="5" strokeLinecap="round" />
      {wet ? <><W cy="-36" rx="33" ry="8" /><ellipse cx="50" cy="74" rx="24" ry="6" fill="#1f2326" /><rect x="44" y="66" width="12" height="6" rx="2" fill="#1f2326" /></>
        : <><ellipse cy="-42" rx="26" ry="8" fill="#1f2326" /><rect x="-10" y="-52" width="20" height="10" rx="3" fill="#1f2326" /></>}
    </>)
    case 'gutter': return (<>
      <rect x="-55" y="-6" width="110" height="12" rx="3" fill="#8a8f93" />
      {wet ? (<>
        <ellipse cx="-35" cy="-5" rx="12" ry="5" fill="#6c9a3b" /><ellipse cx="-12" cy="-7" rx="14" ry="6" fill="#88b04b" />
        <ellipse cx="12" cy="-6" rx="12" ry="5" fill="#6c9a3b" /><ellipse cx="36" cy="-7" rx="13" ry="6" fill="#a4bf5b" />
        <rect x="-44" y="-3" width="88" height="5" fill="url(#water)" className="water" />
        <path d="M44 8q3 7 0 10q-3-3 0-10z" fill="#5aa6cc" className="water" />
      </>) : (<>
        <rect x="-50" y="-4" width="100" height="3" rx="1.5" fill="#6f7478" />
        <rect x="47" y="4" width="8" height="40" fill="#8a8f93" /><path d="M47 44h8l4 6h-16z" fill="#7a7f83" />
      </>)}
    </>)
    case 'cup': return wet ? (<>
      <path d="M-15-16h30l-4 34h-22z" fill="#f4f4f4" stroke="#c9c9c9" strokeWidth="2" />
      <rect x="-13" y="-4" width="26" height="8" fill="#e0567a" opacity=".8" />
      <W cy="-15" rx="13" ry="3.5" />
    </>) : (<>
      <path d="M-30 16l7-13 10 5 8-10 10 8 10-5 7 13-7 7h-38z" fill="#f4f4f4" stroke="#b9b9b9" strokeWidth="2" strokeLinejoin="round" />
      <path d="M-20 13l12-3 10 3 12-4" stroke="#e0567a" strokeWidth="4" fill="none" opacity=".8" />
    </>)
    case 'bin': return (<>
      <path d="M-22-14h44l-5 50h-34z" fill="#1a6b60" /><path d="M-10-2v30M0-2v30M10-2v30" stroke="#0f4f46" strokeWidth="3" />
      {wet ? <><ellipse cy="-14" rx="22" ry="5" fill="#113d3c" /><W cy="-14" rx="18" ry="3.5" /><ellipse cx="-30" cy="38" rx="26" ry="6" fill="#113d3c" /><rect x="-38" y="30" width="16" height="6" rx="2.5" fill="#0b2e2d" /></>
        : <><rect x="-26" y="-22" width="52" height="10" rx="4" fill="#113d3c" /><rect x="-8" y="-28" width="16" height="7" rx="3" fill="#113d3c" /></>}
    </>)
    case 'drum': return (<>
      <rect x="-26" y="-30" width="52" height="62" rx="6" fill="#2f6fa8" />
      <path d="M-26-8h52M-26 14h52" stroke="#24598a" strokeWidth="3" />
      {wet ? <><ellipse cy="-30" rx="26" ry="7" fill="#24598a" /><W cy="-30" rx="22" ry="5" /></>
        : <><path d="M-30-32q-2 10 3 14M30-32q2 10-3 14" stroke="#efe6cf" strokeWidth="5" fill="none" strokeLinecap="round" /><ellipse cy="-32" rx="30" ry="9" fill="#efe6cf" /><path d="M-27-25h54" stroke="#8a6a44" strokeWidth="2.5" /></>}
    </>)
    case 'can': return wet ? (<>
      <rect x="-12" y="-16" width="24" height="32" rx="2" fill="#b9c2c7" /><rect x="-12" y="-6" width="24" height="12" fill="#d9342b" />
      <ellipse cy="-16" rx="12" ry="4" fill="#8e979c" /><W cy="-16" rx="10" ry="3" />
    </>) : (<>
      <path d="M-26 18l3-9 8-4 8 5 8-6 8 5 6 9z" fill="#b9c2c7" stroke="#8e979c" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-20 13l8-3 8 3 8-3 8 3 6-1" stroke="#d9342b" strokeWidth="5" fill="none" />
    </>)
    case 'drain': return (<>
      <rect x="-58" y="-12" width="116" height="24" rx="3" fill="#b5ad9c" />
      <rect x="-52" y="-7" width="104" height="14" fill={wet ? '#6f675b' : '#8d8579'} />
      {wet ? (<>
        <rect x="-52" y="-6" width="104" height="12" fill="url(#water)" className="water" />
        <ellipse cx="-30" cy="-1" rx="9" ry="4" fill="#6c9a3b" /><ellipse cx="24" cy="1" rx="10" ry="4" fill="#88b04b" />
        <path d="M-6-6l10 2 4 8-12 2-6-6z" fill="#f4f4f4" stroke="#c9c9c9" />
      </>) : <path d="M-44 0h16M-12 0h16M20 0h16" stroke="#a69e90" strokeWidth="2" strokeLinecap="round" />}
    </>)
    case 'bamboo': return (<>
      {[[-18, -14, 40], [0, -26, 52], [18, -8, 34]].map(([x, top, h]) => (
        <g key={x}>
          <rect x={x - 8} y={top} width="16" height={h} fill="#7fa54a" />
          <path d={`M${x - 8} ${top + h * 0.55}h16`} stroke="#5d8333" strokeWidth="2.5" />
          <ellipse cx={x} cy={top} rx="8" ry="3" fill="#4f7f2f" />
          {wet ? <W cx={x} cy={top} rx="6" ry="2" /> : <ellipse cx={x} cy={top} rx="6" ry="2" fill={SAND} />}
        </g>
      ))}
    </>)
    case 'claypot': return (<>
      <path d="M-12-24h24c0 4 10 6 14 18c8 24-8 40-26 40s-34-16-26-40c4-12 14-14 14-18z" fill="#b8673d" />
      <path d="M-22 6q22 8 44 0" stroke="#9a5230" strokeWidth="3" fill="none" />
      <ellipse cy="-24" rx="15" ry="4" fill="#9a5230" />
      {wet ? <W cy="-24" rx="12" ry="3" /> : <><ellipse cy="-27" rx="19" ry="5" fill="#d9d2c3" /><ellipse cy="-31" rx="5" ry="2.5" fill="#bdb4a2" /></>}
    </>)
    case 'actray': return (<>
      <rect x="-46" y="-56" width="92" height="34" rx="5" fill="#f4f4f4" stroke="#c9c9c9" strokeWidth="2" />
      <path d="M-38-32h76M-38-28h76" stroke="#d5d5d5" strokeWidth="2" />
      {wet ? (<>
        <path d="M0-22v24" stroke="#c9c9c9" strokeWidth="4" />
        <path d="M-26 6h52l-4 14h-44z" fill="#9aa3a8" />
        <rect x="-23" y="6" width="46" height="5" fill="url(#water)" className="water" />
        <path d="M0 2q2 4 0 6q-2-2 0-6z" fill="#5aa6cc" className="water" />
      </>) : <path d="M0-22v70q0 8 10 8h20" stroke="#c9c9c9" strokeWidth="4" fill="none" />}
    </>)
    default: return null
  }
}

function Mark({ state, cx, cy, r }) {
  if (!state) return null
  const col = state === 'found' ? '#1f9d55' : state === 'wrong' ? '#d9342b' : state === 'missed' ? '#f2b035' : '#6b7c78'
  return (
    <g className={'mark ' + state} pointerEvents="none">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={col} strokeWidth="5" strokeDasharray={state === 'missed' ? '10 8' : undefined} />
      <circle cx={cx + r * 0.72} cy={cy - r * 0.72} r="14" fill={col} />
      {state === 'found' && <path d={`M${cx + r * 0.72 - 6} ${cy - r * 0.72}l4 4 8-8`} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />}
      {state === 'wrong' && <path d={`M${cx + r * 0.72 - 5} ${cy - r * 0.72 - 5}l10 10m0-10l-10 10`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />}
      {state === 'wrong' && (
        <g className="mozzie" transform={`translate(${cx} ${cy - r * 0.3})`}>
          <g className="mozzie-fly">
            <ellipse rx="2.2" ry="6" fill="#1f2326" /><ellipse cx="-5" cy="-4" rx="5" ry="2.4" fill="#cfe3ee" opacity=".85" /><ellipse cx="5" cy="-4" rx="5" ry="2.4" fill="#cfe3ee" opacity=".85" />
            <path d="M-1.5 3l-5 5M1.5 3l5 5M0-6v-4" stroke="#1f2326" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </g>)}
      {state === 'missed' && <text x={cx + r * 0.72} y={cy - r * 0.72 + 5} textAnchor="middle" fontSize="16" fontWeight="800" fill="#2a1d00">!</text>}
    </g>
  )
}
