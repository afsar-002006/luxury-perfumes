import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Bottle3D, { hasWebGL } from './Bottle3D.jsx'
import Motes from './Motes.jsx'
import { INGREDIENTS, img } from '../data.js'
import { gsap, ScrollTrigger } from '../scroll.js'
import useMedia from '../useMedia.js'

const ANGLES = [['The face', 'A square-shouldered flacon with the label framed in fine gold.'], ['The profile', 'A slim side view lets light pass through the liquid.'], ['The reverse', 'The signature repeats, so no side is the back.'], ['The crown', 'A faceted cap above a knurled gold collar.']]

function Angles() {
  const small = useMedia('(max-width: 820px)')
  const use3d = !small && hasWebGL()
  const ref = useRef(), progress = useRef(0)
  const [a, setA] = useState(0)
  useLayoutEffect(() => {
    if (!use3d) return
    const t = ScrollTrigger.create({ trigger: ref.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { progress.current = s.progress; setA(Math.min(3, Math.floor(s.progress * 4))) } })
    return () => t.kill()
  }, [use3d])
  if (!use3d) return (
    <div className="px-6">
      <img src={img('p_noir')} alt="Eclipse Noir bottle" className="feather float mx-auto w-full max-w-sm" />
      <ul className="mx-auto mt-4 max-w-md space-y-5">{ANGLES.map(([t, d]) => <li key={t} className="border-l border-gold/50 pl-4"><h3 className="text-2xl">{t}</h3><p className="text-sm text-champagne/70">{d}</p></li>)}</ul>
    </div>
  )
  return (
    <div ref={ref} className="relative h-[320vh]">
      <div className="sticky top-0 grid h-screen grid-cols-[1fr_1.4fr] items-center pl-[6vw]">
        <AnimatePresence mode="wait">
          <motion.div key={a} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.35 }}>
            <p className="eyebrow">View {a + 1} of 4</p>
            <h3 className="mt-3 text-6xl">{ANGLES[a][0]}</h3>
            <p className="mt-4 max-w-sm text-champagne/75">{ANGLES[a][1]}</p>
            <p className="mt-8 text-[10px] tracking-[.3em] uppercase text-champagne/45">Scroll, move or drag to turn</p>
          </motion.div>
        </AnimatePresence>
        <div className="h-[88vh] min-w-0"><Bottle3D progress={progress} /></div>
      </div>
    </div>
  )
}

function Card({ it }) {
  const [on, setOn] = useState(false)
  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    gsap.to(e.currentTarget, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 14, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 14, duration: 0.4 })
  }
  return (
    <button onClick={() => setOn(!on)} aria-pressed={on} onPointerMove={tilt} onPointerLeave={(e) => gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.6 })}
      className="group relative h-64 w-56 shrink-0 cursor-pointer snap-start overflow-hidden border border-gold/25 bg-gradient-to-b from-[#130d07] to-ink p-5 text-left [transform-style:preserve-3d] hover:border-gold">
      {it.art ? <img src={img(it.art)} alt="" className={`absolute top-4 left-1/2 h-32 -translate-x-1/2 object-contain transition duration-700 ${on ? 'scale-75 opacity-20' : 'group-hover:scale-110'}`} />
        : <span aria-hidden className={`absolute top-6 left-1/2 flex size-24 -translate-x-1/2 items-center justify-center rounded-full border border-gold/50 font-display text-5xl text-gold transition ${on ? 'opacity-20' : ''}`}>{it.name[0]}</span>}
      <span className="absolute inset-x-5 bottom-5 block">
        <span className="eyebrow !text-[9px]">{it.family}</span>
        <span className="mt-1 block font-display text-2xl">{it.name}</span>
        <span className={`block overflow-hidden text-xs leading-5 text-champagne/75 transition-all duration-500 ${on ? 'max-h-28 pt-2' : 'max-h-0'}`}>{it.text}</span>
        {!on && <span className="mt-2 block text-[10px] tracking-[.2em] uppercase text-champagne/45">Tap to reveal</span>}
      </span>
    </button>
  )
}

export default function Experience() {
  const row = useRef()
  const slide = (d) => row.current.scrollBy({ left: d * 240, behavior: 'smooth' })
  return (
    <section id="experience" className="relative">
      <Motes count={24} seed={7} />
      <div className="px-6 pt-20 text-center"><p className="eyebrow">Interactive Atelier</p><h2 className="mt-4 text-4xl md:text-6xl">Turn it in the light</h2></div>
      <Angles />
      <div className="relative mx-auto max-w-[1400px] px-6 py-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-3xl md:text-5xl">The raw palette</h2>
          <div className="flex gap-2"><button className="btn !px-4" aria-label="Previous ingredients" onClick={() => slide(-1)}>←</button><button className="btn !px-4" aria-label="More ingredients" onClick={() => slide(1)}>→</button></div>
        </div>
        <div ref={row} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4" style={{ perspective: 900 }}>{INGREDIENTS.map((it) => <Card key={it.name} it={it} />)}</div>
      </div>
    </section>
  )
}
