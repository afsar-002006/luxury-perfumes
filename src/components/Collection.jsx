import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PRODUCTS, img, money } from '../data.js'
import { lockScroll } from '../scroll.js'

const Notes = ({ p }) => (
  <dl className="grid grid-cols-[52px_1fr] gap-x-3 gap-y-1 text-xs text-champagne/75">
    {[['Top', p.top], ['Heart', p.heart], ['Base', p.base]].map(([k, v]) => [<dt key={k} className="tracking-[.15em] uppercase text-gold">{k}</dt>, <dd key={k + 'v'}>{v}</dd>])}
  </dl>
)

export default function Collection({ onAdd, detail, setDetail }) {
  const p = PRODUCTS.find((x) => x.id === detail)
  useEffect(() => {
    if (!p) return
    lockScroll(true)
    const esc = (e) => e.key === 'Escape' && setDetail(null)
    addEventListener('keydown', esc)
    return () => { removeEventListener('keydown', esc); lockScroll(false) }
  }, [p, setDetail])
  return (
    <section id="collection" className="mx-auto max-w-[1400px] px-6 py-24">
      <div className="text-center"><p className="eyebrow">The Collection</p><h2 className="mt-4 text-4xl md:text-6xl">Five phases of the eclipse</h2></div>
      <div className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-16">
        {PRODUCTS.map((x, i) => (
          <motion.article key={x.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: (i % 3) * 0.12, duration: 0.8 }}
            className="group flex w-full max-w-[400px] flex-col sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.4rem)]">
            <button onClick={() => setDetail(x.id)} aria-label={`View ${x.name}`} className="cursor-pointer overflow-hidden">
              <img src={img(`p_${x.id}`)} alt={`${x.name} eau de parfum bottle`} className="feather aspect-[4/5] w-full object-cover transition duration-1000 group-hover:scale-105" />
            </button>
            <div className="mt-3 flex items-baseline justify-between gap-3 border-b border-gold/25 pb-3"><h3 className="text-3xl">{x.name}</h3><span className="text-sm text-gold">{money(x.price)}</span></div>
            <p className="my-4 text-sm leading-6 text-champagne/75">{x.desc}</p>
            <Notes p={x} />
            <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
              <button className="btn !px-2" onClick={() => setDetail(x.id)}>View Details</button>
              <button className="btn btn-gold !px-2" onClick={() => onAdd(x.id)}>Add to Cart</button>
            </div>
          </motion.article>
        ))}
      </div>
      <AnimatePresence>
        {p && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4" onClick={() => setDetail(null)}>
            <motion.div data-lenis-prevent role="dialog" aria-modal="true" aria-label={p.name} initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} onClick={(e) => e.stopPropagation()}
              className="grid max-h-[92svh] w-full max-w-4xl gap-6 overflow-y-auto border border-gold/35 bg-ink p-5 md:grid-cols-2 md:p-8">
              <img src={img(`p_${p.id}`)} alt="" className="feather mx-auto max-h-[60svh] w-auto" />
              <div className="self-center">
                <p className="eyebrow">Eau de Parfum · 100 ml</p>
                <h3 className="mt-2 text-5xl">{p.name}</h3>
                <p className="mt-2 text-gold">{money(p.price)}</p>
                <p className="my-5 leading-7 text-champagne/80">{p.desc}</p>
                <Notes p={p} />
                <div className="mt-8 flex flex-wrap gap-3">
                  <button className="btn btn-gold" onClick={() => { setDetail(null); onAdd(p.id) }}>Add to Cart</button>
                  <button autoFocus className="btn" onClick={() => setDetail(null)}>Close</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
