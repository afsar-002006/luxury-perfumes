import { useLayoutEffect, useRef, useState } from 'react'
import StageVisual from './StageVisual.jsx'
import { STAGES } from '../data.js'
import { gsap, ScrollTrigger, goTo, reduced } from '../scroll.js'
import useMedia from '../useMedia.js'

/* Adds one stage's scroll-scrubbed motion to a timeline, starting at `at`, lasting 1 unit. */
function choreograph(tl, el, at) {
  const q = gsap.utils.selector(el)
  const add = (sel, from, to, offset = 0.05, dur = 0.6) => {
    const t = q(sel)
    if (t.length) tl.fromTo(t, from, { ease: 'power2.out', duration: dur, immediateRender: true, ...to }, at + offset)
  }
  add('.a-fly', { xPercent: (i, n) => n.dataset.x * 3, yPercent: (i, n) => n.dataset.y * 3, rotation: (i) => (i % 2 ? 60 : -60), opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, stagger: 0.025 }, 0, 0.5)
  add('.a-fall', { y: -120, rotation: -50, opacity: 0 }, { y: 70, rotation: 40, opacity: 1, stagger: 0.12 }, 0.1, 0.45)
  add('.a-glow', { scale: 0.3, opacity: 0 }, { scale: 1.1, opacity: 0.55 }, 0.2)
  add('.a-wipe', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' })
  add('.a-belt', { xPercent: 22, opacity: 0.3 }, { xPercent: 0, opacity: 1 }, 0, 0.2)
  add('.a-stream', { scaleY: 0, opacity: 1 }, { scaleY: 1, opacity: 1 }, 0.22, 0.12)
  add('.a-fill', { clipPath: 'inset(89% 0 10% 0)' }, { clipPath: 'inset(45% 0 10% 0)', ease: 'none' }, 0.32, 0.45)
  if (q('.a-stream').length) tl.to(q('.a-stream'), { opacity: 0, duration: 0.06 }, at + 0.77)
  add('.a-cap', { yPercent: -22 }, { yPercent: 0 }, 0.1, 0.4)
  add('.a-label', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }, 0.5, 0.3)
  add('.a-scan', { top: '12%' }, { top: '80%', ease: 'none' }, 0.1, 0.65)
  add('.a-check', { opacity: 0.15, x: -10 }, { opacity: 1, x: 0, stagger: 0.13, duration: 0.2 }, 0.2, 0.2)
  add('.a-boxl', { xPercent: -40, yPercent: 8, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1 }, 0.1, 0.5)
  add('.a-boxr', { xPercent: 40, yPercent: 8, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1 }, 0.25, 0.5)
  add('.a-zoom', { scale: 1.18, filter: 'brightness(.35)' }, { scale: 1, filter: 'brightness(1.15)' }, 0.05, 0.75)
}

function Copy({ s, i }) {
  return (
    <div className="stage-copy">
      <p className="eyebrow">Stage {String(i + 1).padStart(2, '0')} / 10 · {s.kicker}</p>
      <h3 className="mt-3 text-4xl leading-[1.05] text-champagne md:text-6xl">{s.name}</h3>
      <p className="mt-4 max-w-md text-sm leading-7 text-champagne/75 md:text-base">{s.text}</p>
    </div>
  )
}

export default function Manufacturing() {
  const small = useMedia('(max-width: 820px)')
  const vertical = small || reduced()
  const root = useRef(), pin = useRef(), st = useRef()
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const stages = gsap.utils.toArray('.stage')
      if (vertical) {
        stages.forEach((el, i) => {
          ScrollTrigger.create({ trigger: el, start: 'top center', end: 'bottom center', onToggle: (self) => self.isActive && setActive(i) })
          if (reduced()) return
          const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.visual'), start: 'top 88%', end: 'center 38%', scrub: 0.5 } })
          choreograph(tl, el, 0)
        })
        return
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pin.current, start: 'top top', end: () => `+=${innerHeight * 11}`, pin: true, scrub: 0.6, invalidateOnRefresh: true,
          onUpdate: (self) => { setActive(Math.min(9, Math.floor(self.progress * 10))); gsap.set('.rail-fill', { scaleY: self.progress }) },
        },
      })
      st.current = tl.scrollTrigger
      stages.forEach((el, i) => {
        if (i) tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: true }, i - 0.04)
        if (i) tl.from(el.querySelector('.stage-copy'), { y: 60, duration: 0.25, ease: 'power2.out' }, i - 0.02)
        choreograph(tl, el, i)
        if (i < 9) tl.to(el, { autoAlpha: 0, duration: 0.1 }, i + 0.9)
      })
      tl.set({}, {}, 10)
    }, root)
    return () => ctx.revert()
  }, [vertical])

  const jump = (i) => {
    if (vertical) return goTo(`stage-${i}`)
    const t = st.current
    goTo(t.start + ((i + 0.7) / 10) * (t.end - t.start))
  }

  return (
    <section id="manufacturing" ref={root} aria-label="How ÉCLIPSE is made">
      <div className="mx-auto max-w-2xl px-6 pt-24 pb-10 text-center md:pt-32">
        <p className="eyebrow">The Manufacture</p>
        <h2 className="mt-4 text-4xl md:text-6xl">Ten movements, from petal to flacon</h2>
        <p className="mt-5 text-sm text-champagne/70">Scroll to travel through the atelier.</p>
      </div>

      {vertical ? (
        <div key="v">
          <div className="sticky top-18 z-20 bg-ink/90 px-5 py-2 backdrop-blur">
            <p className="flex justify-between text-[10px] tracking-[.25em] uppercase"><span>{STAGES[active].name}</span><span className="text-gold">{active + 1}/10</span></p>
            <div className="mt-1.5 flex gap-1">{STAGES.map((s, i) => <button key={s.id} aria-label={`Go to ${s.name}`} onClick={() => jump(i)} className="h-4 flex-1"><i className={`block h-0.5 ${i <= active ? 'bg-gold' : 'bg-gold/20'}`} /></button>)}</div>
          </div>
          {STAGES.map((s, i) => (
            <article id={`stage-${i}`} key={s.id} className="stage flex min-h-[90svh] flex-col justify-center gap-6 overflow-hidden px-6 py-16">
              <div className="visual [--vh:62svh]"><StageVisual id={s.id} mobile={small} /></div>
              <Copy s={s} i={i} />
            </article>
          ))}
        </div>
      ) : (
        <div key="h" ref={pin} className="relative h-screen overflow-hidden bg-ink">
          {STAGES.map((s, i) => (
            <article key={s.id} className={`stage absolute inset-0 grid grid-cols-[34%_1fr] items-center gap-6 pr-20 pl-[5vw] pt-14 ${i ? 'invisible' : ''}`}>
              <Copy s={s} i={i} />
              <div className="visual min-w-0 [--vh:80vh]"><StageVisual id={s.id} /></div>
            </article>
          ))}
          <nav aria-label="Manufacturing progress" className="absolute top-1/2 right-6 flex -translate-y-1/2 flex-col items-end">
            <div className="absolute inset-y-0 right-0 w-px bg-gold/20"><i className="rail-fill block h-full w-full origin-top scale-y-0 bg-gold" /></div>
            {STAGES.map((s, i) => (
              <button key={s.id} onClick={() => jump(i)} aria-current={i === active ? 'step' : undefined} aria-label={`Stage ${i + 1}: ${s.name}`} title={s.name}
                className={`cursor-pointer py-2 pr-4 text-[11px] tracking-[.2em] ${i === active ? 'text-gold' : 'text-champagne/35 hover:text-champagne'}`}>
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </nav>
        </div>
      )}
    </section>
  )
}
