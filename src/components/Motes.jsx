import { useMemo } from 'react'
export default function Motes({ count = 30, seed = 1 }) {
  const list = useMemo(() => {
    let s = seed * 9301
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    return Array.from({ length: count }, () => ({ left: `${r() * 100}%`, top: `${20 + r() * 80}%`, width: 1 + r() * 3, d: 5 + r() * 8, delay: -r() * 12 }))
  }, [count, seed])
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {list.map((m, i) => <i key={i} className="mote" style={{ left: m.left, top: m.top, width: m.width, height: m.width, animationDuration: `${m.d}s`, animationDelay: `${m.delay}s` }} />)}
    </div>
  )
}
