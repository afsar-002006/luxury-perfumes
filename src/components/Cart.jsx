import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PRODUCTS, img, money } from '../data.js'
import { goTo, lockScroll } from '../scroll.js'

export default function Cart({ open, onClose, cart, setQty }) {
  const [note, setNote] = useState(false)
  const items = PRODUCTS.filter((p) => cart[p.id])
  const total = items.reduce((n, p) => n + p.price * cart[p.id], 0)
  useEffect(() => {
    if (!open) return
    setNote(false); lockScroll(true)
    const esc = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc)
    return () => { removeEventListener('keydown', esc); lockScroll(false) }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-ink/70" onClick={onClose}>
          <motion.aside data-lenis-prevent role="dialog" aria-modal="true" aria-label="Your cart" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.4 }}
            onClick={(e) => e.stopPropagation()} className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-gold/30 bg-[#090806] p-6">
            <div className="flex items-center justify-between"><h2 className="text-3xl">Your cart</h2><button autoFocus className="btn !px-4" onClick={onClose}>Close</button></div>
            <div className="mt-6 flex-1 overflow-y-auto">
              {!items.length && <div className="text-champagne/70"><p>Your cart is empty.</p><button className="btn mt-4" onClick={() => { onClose(); setTimeout(() => goTo('collection'), 50) }}>Explore Collection</button></div>}
              {items.map((p) => (
                <div key={p.id} className="flex gap-4 border-b border-gold/20 py-4">
                  <img src={img(`p_${p.id}`)} alt="" className="h-24 w-20 object-cover" />
                  <div className="flex-1">
                    <p className="font-display text-xl">{p.name}</p><p className="text-sm text-gold">{money(p.price)}</p>
                    <div className="mt-2 flex items-center gap-1 text-sm">
                      <button aria-label={`One fewer ${p.name}`} className="size-9 border border-gold/40" onClick={() => setQty(p.id, cart[p.id] - 1)}>−</button>
                      <span className="w-9 text-center">{cart[p.id]}</span>
                      <button aria-label={`One more ${p.name}`} className="size-9 border border-gold/40" onClick={() => setQty(p.id, cart[p.id] + 1)}>+</button>
                      <button className="ml-auto text-xs text-champagne/60 underline" onClick={() => setQty(p.id, 0)}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {items.length > 0 && (
              <div className="pt-4">
                <p className="flex justify-between"><span>Subtotal</span><span className="text-gold">{money(total)}</span></p>
                <button className="btn btn-gold mt-4 w-full" onClick={() => setNote(true)}>Checkout</button>
                {note && <p role="status" className="mt-3 text-xs leading-5 text-champagne/80">This is a preview store: no payment system is connected, so no order has been placed.</p>}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
