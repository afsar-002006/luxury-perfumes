import { useEffect, useState } from 'react'

const blank = { type: 'Manufacturing enquiry', name: '', email: '', company: '', quantity: '', message: '' }
const hot = () => window.claude?.hot

function Field({ label, name, form, set, area, ...rest }) {
  const Tag = area ? 'textarea' : 'input'
  return <label className="block"><span className="text-[10px] tracking-[.25em] uppercase text-gold">{label}</span><Tag className="field" name={name} value={form[name]} onChange={(e) => set({ ...form, [name]: e.target.value })} {...rest} /></label>
}

export default function Contact() {
  const [form, set] = useState(() => hot()?.data?.form ?? blank)
  const [sent, setSent] = useState(false)
  const [news, setNews] = useState('')
  const [joined, setJoined] = useState(false)
  const [social, setSocial] = useState('')
  useEffect(() => { hot()?.snapshot?.(() => ({ form })) }, [form])
  const maker = form.type === 'Manufacturing enquiry'
  return (
    <>
      <section id="contact" className="mx-auto grid max-w-[1300px] gap-14 px-6 py-24 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 className="mt-4 text-4xl md:text-6xl">Make something with us</h2>
          <p className="mt-6 max-w-sm leading-7 text-champagne/75">Tell us about a private-label line, a bespoke fragrance or a question about your order.</p>
          <h3 className="mt-10 text-2xl">Visit the atelier</h3>
          <address className="mt-2 text-sm leading-7 text-champagne/75 not-italic">ÉCLIPSE Manufacture<br />[Street address to be added]<br />[City, country]<br />By appointment</address>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); set(blank) }} onFocus={() => setSent(false)} className="space-y-6">
          <label className="block"><span className="text-[10px] tracking-[.25em] uppercase text-gold">Enquiry type</span>
            <select className="field" value={form.type} onChange={(e) => set({ ...form, type: e.target.value })}>
              <option>Manufacturing enquiry</option><option>General contact</option><option>Stockist enquiry</option>
            </select>
          </label>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Name" name="name" form={form} set={set} required autoComplete="name" />
            <Field label="Email" name="email" type="email" form={form} set={set} required autoComplete="email" />
            {maker && <Field label="Company" name="company" form={form} set={set} autoComplete="organization" />}
            {maker && <Field label="Estimated bottles" name="quantity" type="number" min="1" form={form} set={set} />}
          </div>
          <Field label="Message" name="message" area rows="4" required form={form} set={set} />
          <button className="btn btn-gold">Send Enquiry</button>
          {sent && <p role="status" className="text-sm text-champagne">Form checked. This is a preview site, so nothing was sent or stored.</p>}
        </form>
      </section>
      <footer className="border-t border-gold/25 px-6 py-16">
        <div className="mx-auto grid max-w-[1300px] gap-10 md:grid-cols-3">
          <div><p className="font-display text-3xl tracking-[.34em]">ÉCLIPSE</p><p className="mt-3 text-sm text-champagne/60">Between light and shadow.</p></div>
          <form onSubmit={(e) => { e.preventDefault(); setJoined(true); setNews('') }}>
            <label htmlFor="news" className="eyebrow">Newsletter</label>
            <div className="mt-2 flex items-end gap-3"><input id="news" type="email" required placeholder="Your email" className="field min-w-0" value={news} onChange={(e) => { setNews(e.target.value); setJoined(false) }} /><button className="btn">Join</button></div>
            {joined && <p role="status" className="mt-2 text-xs">Preview only: you have not been subscribed to anything.</p>}
          </form>
          <div className="md:text-right">
            <p className="eyebrow">Follow</p>
            <div className="mt-3 flex gap-5 md:justify-end">{['Instagram', 'Pinterest', 'LinkedIn', 'YouTube'].map((s) => <button key={s} className="cursor-pointer text-sm hover:text-gold" onClick={() => setSocial(s)}>{s}</button>)}</div>
            {social && <p role="status" className="mt-2 text-xs text-champagne/70">The {social} link will be added when the account exists.</p>}
          </div>
        </div>
        <p className="mx-auto mt-14 max-w-[1300px] text-xs text-champagne/45">© {new Date().getFullYear()} ÉCLIPSE. Concept preview: products and prices are samples.</p>
      </footer>
    </>
  )
}
