import { motion } from 'framer-motion'
import { img } from '../data.js'

const PILLARS = [
  ['Craftsmanship', 'Machines give us consistency; hands and noses give us judgement. We keep both at every bench.'],
  ['Ingredient selection', 'We choose materials for character first, and we would rather wait for a good lot than settle for a flat one.'],
  ['Fragrance development', 'A composition begins as a mood, becomes a formula, and is revised on skin until it says what we meant.'],
  ['Manufacturing process', 'Distil, blend, rest, filter, fill. Each step is recorded against a batch so it can be traced and repeated.'],
  ['Luxury packaging', 'Black for the shadow, gold for the light: a case made to be kept after the last drop.'],
]

export default function Story() {
  return (
    <section id="story" className="mx-auto grid max-w-[1300px] gap-14 px-6 py-24 lg:grid-cols-2">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="eyebrow">The House</p>
        <h2 className="mt-4 text-4xl leading-tight md:text-6xl">We compose in the moment the light goes out.</h2>
        <p className="mt-6 max-w-md leading-8 text-champagne/75">An eclipse is brief: brightness and dark held in one place. ÉCLIPSE makes perfume in that tension, pairing radiant top notes with deep, patient bases.</p>
        <img src={img('line')} alt="Amber perfume bottles on a capping line" className="mt-8 w-full border border-gold/25" />
      </div>
      <ol>
        {PILLARS.map(([t, d], i) => (
          <motion.li key={t} initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8 }} className="border-t border-gold/25 py-10">
            <span className="font-display text-gold">{['I', 'II', 'III', 'IV', 'V'][i]}</span>
            <h3 className="mt-2 text-3xl md:text-4xl">{t}</h3>
            <p className="mt-3 max-w-md leading-7 text-champagne/75">{d}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
