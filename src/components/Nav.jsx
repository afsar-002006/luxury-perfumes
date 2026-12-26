import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { goTo } from '../scroll.js'

const links = [['manufacturing', 'Manufacturing'], ['experience', 'Experience'], ['collection', 'Collection'], ['story', 'The House'], ['contact', 'Contact']]

export default function Nav({ count, onCart }) {
  const [open, setOpen] = useState(false)
  const go = (id) => { setOpen(false); requestAnimationFrame(() => goTo(id)) }
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-ink via-ink/70 to-transparent">
      <nav aria-label="Main" className="mx-auto flex h-18 max-w-[1500px] items-center justify-between px-5 md:px-10">
        <button onClick={() => go('top')} className="cursor-pointer font-display text-xl tracking-[.26em] sm:text-2xl sm:tracking-[.34em]">ÉCLIPSE</button>
        <ul className="hidden gap-9 lg:flex">
          {links.map(([id, l]) => <li key={id}><button onClick={() => go(id)} className="cursor-pointer text-[11px] tracking-[.26em] uppercase hover:text-gold">{l}</button></li>)}
        </ul>
        <div className="flex items-center gap-3 text-[11px] tracking-[.16em] uppercase sm:gap-5 sm:tracking-[.26em]">
          <button onClick={onCart} className="min-h-11 cursor-pointer hover:text-gold" aria-label={`Open cart, ${count} items`}>CART ({count})</button>
          <button className="min-h-11 cursor-pointer lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'CLOSE' : 'MENU'}</button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="border-y border-gold/25 bg-ink/97 px-6 py-3 lg:hidden">
            {links.map(([id, l]) => <li key={id}><button onClick={() => go(id)} className="w-full py-3 text-left font-display text-2xl">{l}</button></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}
