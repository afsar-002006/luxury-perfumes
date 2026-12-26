import { useCallback, useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Manufacturing from './components/Manufacturing.jsx'
import Experience from './components/Experience.jsx'
import Collection from './components/Collection.jsx'
import Cart from './components/Cart.jsx'
import Story from './components/Story.jsx'
import Contact from './components/Contact.jsx'
import LiquidDivider from './components/LiquidDivider.jsx'
import { PRODUCTS } from './data.js'
import { startSmoothScroll, ScrollTrigger } from './scroll.js'

const load = () => {
  try {
    const raw = JSON.parse(localStorage.getItem('eclipse-cart')) || {}
    return Object.fromEntries(PRODUCTS.filter((p) => raw[p.id] > 0).map((p) => [p.id, Math.min(99, Math.floor(raw[p.id]))]))
  } catch { return {} }
}

export default function App() {
  const [cart, setCart] = useState(load)
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  useEffect(() => startSmoothScroll(), [])
  useEffect(() => { document.fonts.ready.then(() => ScrollTrigger.refresh()) }, [])
  useEffect(() => { try { localStorage.setItem('eclipse-cart', JSON.stringify(cart)) } catch { /* storage unavailable */ } }, [cart])
  const setQty = useCallback((id, n) => setCart((c) => { const next = { ...c }; if (n > 0) next[id] = Math.min(99, n); else delete next[id]; return next }), [])
  const add = (id) => { setCart((c) => ({ ...c, [id]: Math.min(99, (c[id] || 0) + 1) })); setOpen(true) }
  const close = useCallback(() => setOpen(false), [])
  return (
    <>
      <Nav count={Object.values(cart).reduce((a, b) => a + b, 0)} onCart={() => setOpen(true)} />
      <main>
        <Hero />
        <LiquidDivider />
        <Manufacturing />
        <LiquidDivider />
        <Experience />
        <LiquidDivider />
        <Collection onAdd={add} detail={detail} setDetail={setDetail} />
        <LiquidDivider />
        <Story />
        <Contact />
      </main>
      <Cart open={open} onClose={close} cart={cart} setQty={setQty} />
    </>
  )
}
