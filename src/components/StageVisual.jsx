import { img } from '../data.js'
import Motes from './Motes.jsx'

/* Frame keeps a fixed aspect ratio so overlays stay registered with the picture. */
function Frame({ ratio, children, label, fade = true }) {
  return (
    <div role="img" aria-label={label} className="relative mx-auto overflow-hidden" style={{ aspectRatio: ratio, width: `min(100%, calc(var(--vh) * ${ratio}))` }}>
      <div className={`absolute inset-0 ${fade ? 'feather' : ''}`}>{children}</div>
    </div>
  )
}
const Pic = ({ n, className = '', style }) => <img src={img(n)} alt="" draggable="false" className={`absolute inset-0 h-full w-full object-cover ${className}`} style={style} />
const pos = (x, y, extra) => ({ left: `${x}%`, top: `${y}%`, ...extra })
const Drops = ({ x, y, color, n = 3 }) => Array.from({ length: n }, (_, i) => <i key={i} className="drop" style={pos(x, y, { background: color, animationDelay: `${i * 0.5}s` })} />)
const Vapour = ({ x, y, n = 5 }) => Array.from({ length: n }, (_, i) => <i key={i} className="vapour" style={pos(x + (i % 3) * 3, y, { width: '16%', aspectRatio: 1, animationDelay: `${i * 0.8}s` })} />)

// [image, final x, final y, width, entry x, entry y] in percent
const RAW = [
  ['c_rose', 29, 16, 20, -60, -40], ['c_orange', 54, 12, 27, 60, -60], ['c_leaves', 70, 36, 24, 80, 0],
  ['c_cinnamon', 10, 34, 24, -80, 10], ['c_sandal', 37, 62, 31, 0, 80], ['c_resin', 63, 63, 29, 60, 60],
  ['c_rose2', 14, 66, 21, -60, 60], ['c_cardamom', 39, 31, 20, 10, -90],
]

export default function StageVisual({ id, mobile }) {
  const s = mobile ? '_m' : '_d'
  switch (id) {
    case 'raw': return (
      <Frame ratio={1} fade={false} label="Rose, dried orange, leaves, cinnamon, sandalwood, resin and cardamom drifting together">
        <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(closest-side,#d6a64c55,#a65c2422,#0000)]" />
        {RAW.map(([n, x, y, w, dx, dy], i) => (
          <div key={n} className="a-fly absolute" data-x={dx} data-y={dy} style={pos(x, y, { width: `${w}%` })}>
            <img src={img(n)} alt="" className="drift w-full drop-shadow-[0_14px_18px_#000]" style={{ animationDelay: `-${i}s` }} />
          </div>
        ))}
      </Frame>
    )
    case 'prep': return (
      <Frame ratio={mobile ? 9 / 16 : 16 / 9} label="Botanicals entering glass flasks filled with amber liquid">
        <Pic n={`s2${s}`} />
        {(mobile ? [[24, 40], [53, 49], [84, 36]] : [[37, 24], [55, 34], [70, 15]]).map(([x, y], i) => (
          <img key={i} src={img(i % 2 ? 'c_rose2' : 'c_rose')} alt="" className="a-fall absolute w-[4.5%] max-md:w-[9%]" style={pos(x - 2, y - 6)} />
        ))}
        {(mobile ? [[26, 52], [55, 58]] : [[38, 36], [57, 45], [69, 30]]).map(([x, y]) => <Drops key={x} x={x} y={y} color="#f0b659" />)}
      </Frame>
    )
    case 'blend': return (
      <Frame ratio={mobile ? 9 / 16 : 16 / 9} label="Essences dripping into a central laboratory flask">
        <Pic n={`s3${s}`} />
        <div className="a-glow absolute rounded-full bg-[radial-gradient(closest-side,#ffd58acc,#0000)] mix-blend-screen" style={mobile ? pos(27, 57, { width: '46%', aspectRatio: 1 }) : pos(40, 55, { width: '20%', aspectRatio: 1 })} />
        {(mobile ? [['#c9485f', 46, 26], ['#f0c35a', 53, 30]] : [['#c9485f', 47, 8], ['#f0c35a', 52, 12], ['#d6842f', 49.5, 4]]).map(([c, x, y]) => <Drops key={c} x={x} y={y} color={c} />)}
      </Frame>
    )
    case 'distil': return (
      <Frame ratio={mobile ? 760 / 1024 : 1024 / 800} label="Hammered copper still with condensing coil and glass flasks">
        <Pic n={`s4${s}`} />
        <Vapour x={mobile ? 22 : 33} y={mobile ? 3 : 5} />
        <Vapour x={mobile ? 72 : 68} y={mobile ? 42 : 52} n={3} />
        <Drops x={mobile ? 79.3 : 76.4} y={mobile ? 46 : 59} color="#ffd58a" />
      </Frame>
    )
    case 'mature': return (
      <Frame ratio={mobile ? 9 / 16 : 16 / 9} label="Three glass vessels of amber perfume linked by copper pipes">
        <Pic n={`s5${s}`} />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
          {(mobile ? ['M16 63 C22 54 43 54 49 63', 'M51 63 C57 54 78 54 85 63'] : ['M26 18 C32 3 44 3 49 18', 'M51 18 C56 3 68 3 74 18']).map((d) => (
            <path key={d} d={d} className="flow" stroke="#ffe0a0" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <div className="a-wipe absolute inset-0 bg-gradient-to-t from-amber/50 to-transparent mix-blend-overlay" />
      </Frame>
    )
    case 'fill': return (
      <Frame ratio={mobile ? 600 / 900 : 1400 / 900} label="Empty glass bottles filling with golden perfume beneath filling nozzles">
        <div className="a-belt absolute inset-0">
          <Pic n={`f_empty${s}`} />
          <Pic n={`f_full${s}`} className="a-fill" />
          {(mobile ? [50] : [13.7, 50, 86.3]).map((x) => <i key={x} className="stream a-stream" style={pos(x, 21, { height: '17%' })} />)}
        </div>
      </Frame>
    )
    case 'cap': return (
      <Frame ratio={9 / 11} label="A cap closing on the Eclipse Noir bottle as its gold label appears">
        <Pic n="a_base" />
        <Pic n="a_cap" className="a-cap" />
        <Pic n="a_label" className="a-label" />
      </Frame>
    )
    case 'qc': return (
      <Frame ratio={mobile ? 0.98 : 1.5} label="Gloved hands inspecting two gold perfume flacons">
        <Pic n={`s8${s}`} />
        <div className="a-scan absolute inset-x-[8%] h-px bg-champagne shadow-[0_0_24px_6px_#d6a64c]" style={{ top: '15%' }} />
        <ul className="absolute bottom-[8%] left-[8%] space-y-1 border border-gold/40 bg-ink/80 px-4 py-3 text-[10px] tracking-[.2em] uppercase md:text-[11px]">
          <li className="text-gold">Sample batch record</li>
          {['Clarity & colour', 'Fill level', 'Cap seal', 'Batch verified'].map((t) => <li key={t} className="a-check">✓ {t}</li>)}
        </ul>
      </Frame>
    )
    case 'pack': return (
      <Frame ratio={1.1} label="Black and gold boxes assembling around an Eclipse Noir bottle">
        <Pic n="k_base" />
        <Pic n="k_left" className="a-boxl" />
        <Pic n="k_right" className="a-boxr" />
      </Frame>
    )
    default: return (
      <Frame ratio={mobile ? 9 / 16 : 16 / 9} label="The finished Eclipse Noir bottle framed by a golden eclipse ring">
        <Pic n={`s10${s}`} className="a-zoom" />
        <Motes count={18} seed={10} />
      </Frame>
    )
  }
}
