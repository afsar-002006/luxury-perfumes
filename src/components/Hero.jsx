import { motion } from 'framer-motion'
import Bottle3D, { hasWebGL } from './Bottle3D.jsx'
import Motes from './Motes.jsx'
import { img } from '../data.js'
import { goTo } from '../scroll.js'
import useMedia from '../useMedia.js'

const rise = (d) => ({ initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, delay: d, ease: [0.2, 0.7, 0.2, 1] } })

export default function Hero() {
  const mobile = useMedia('(max-width: 820px)')
  const use3d = !mobile && hasWebGL()
  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-hidden md:block md:h-svh md:min-h-[640px]">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#2a1a08_0%,#0b0805_40%,#050505_75%)]" />
      <Motes count={mobile ? 22 : 46} seed={3} />
      <div className="relative mt-16 h-[44svh] md:absolute md:inset-0 md:mt-0 md:h-auto">
        <div aria-hidden className="eclipse top-1/2 left-1/2 w-[min(70vw,38svh)] -translate-x-1/2 -translate-y-[56%] md:left-[62%] md:w-[min(33vw,56svh)]" />
        <div className="absolute inset-0 md:top-10 md:left-[24%]">
          {use3d ? <Bottle3D /> : (
            <img src={img('h_mobile')} alt="ÉCLIPSE Eclipse Noir eau de parfum in black glass with a gold collar" className="float drop-shadow-[0_0_24px_#d6a64c55] mx-auto h-full w-auto object-contain" />
          )}
        </div>
      </div>
      <div className="pointer-events-none relative z-10 px-6 pb-12 text-center md:absolute md:top-1/2 md:left-[6vw] md:w-[36vw] md:max-w-[520px] md:-translate-y-1/2 md:p-0 md:text-left">
        <motion.p {...rise(0.1)} className="eyebrow">Maison de Parfum · Manufacture</motion.p>
        <motion.h1 {...rise(0.25)} className="mt-3 text-[clamp(3.4rem,8.2vw,8rem)] leading-none tracking-[.08em] text-champagne [text-shadow:0_4px_40px_#000]">ÉCLIPSE</motion.h1>
        <motion.p {...rise(0.4)} className="mx-auto mt-4 max-w-[24ch] font-display text-2xl italic text-champagne/85 md:mx-0 md:text-3xl">A Fragrance Suspended Between Light and Shadow.</motion.p>
        <motion.div {...rise(0.55)} className="pointer-events-auto mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start lg:flex-row">
          <button className="btn btn-gold" onClick={() => goTo('collection')}>Explore Collection</button>
          <button className="btn" onClick={() => goTo('manufacturing')}>Our Manufacturing</button>
        </motion.div>
      </div>
      {use3d && <p aria-hidden className="absolute right-8 bottom-7 text-[10px] tracking-[.3em] uppercase text-champagne/50">Drag to rotate</p>}
    </section>
  )
}
