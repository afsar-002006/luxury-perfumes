import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

let lenis = null
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function startSmoothScroll() {
  if (reduced()) return () => {}
  lenis = new Lenis({ lerp: 0.1 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => { gsap.ticker.remove(tick); lenis.destroy(); lenis = null }
}
export function goTo(target) {
  const el = typeof target === 'string' ? document.getElementById(target) : null
  const y = el ? el.getBoundingClientRect().top + scrollY : target
  lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y })
}
export const lockScroll = (on) => {
  if (on) lenis?.stop(); else lenis?.start()
  document.documentElement.style.overflow = on ? 'hidden' : ''
}
