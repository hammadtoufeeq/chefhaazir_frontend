import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueries } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import api, { errorMessage } from '../lib/api'
import { contact } from '../constants/contact'
import { images } from '../constants/images'
import SafeImage from '../components/SafeImage'
import { FREE_DELIVERY_FROM, DELIVERY_FEE } from '../constants/grocery'
import { useAuth } from '../context/AuthContext'
import Icon from '../components/Icon'
import Reveal from '../components/Reveal'
import GreenHero, { Accent } from '../components/GreenHero'

const subjects = [
    'Help with a booking',
    'Groceries & delivery',
    'Dawat or event booking',
    'Become a chef',
    'Run a city grocery store',
    'Payments & settlements',
    'Something else'
]

const MESSAGE_MAX = 1000

const faqs = [
    { q: 'How do I pay?', a: 'In cash, to the chef, after the meal. You pay the chef’s fee plus any groceries and delivery you added. There is no advance payment.' },
    { q: 'Can I cancel or reschedule?', a: 'You can cancel for free until 1.5 hours before the slot from My Bookings. To change the time, cancel and send a new request for another slot.' },
    { q: 'Who buys the groceries?', a: `Our own store in your city. Add items on the booking form; once the chef accepts, the store delivers them to the chef, who brings them along. Delivery is free from Rs ${FREE_DELIVERY_FROM}, otherwise Rs ${DELIVERY_FEE}.` },
    { q: 'How fast does a chef reply?', a: 'Within 15 minutes. If the chef doesn’t answer in time, the request expires and you can book someone else.' },
    { q: 'What if something goes wrong?', a: 'Report an issue on the booking from the slot start until 24 hours after it ends. Our team reviews every report and decides.' }
]

const Label = ({ htmlFor, children, hint }) => (
    <label htmlFor={htmlFor} className="flex items-baseline justify-between text-[10px] font-bold uppercase tracking-[0.12em] text-ink/70">
        {children} {hint && <span className="font-medium normal-case tracking-normal text-muted">{hint}</span>}
    </label>
)
const fieldClass = (bad) => `mt-2 w-full rounded-lg border bg-cream/60 px-3.5 py-3 text-[14px] outline-none transition placeholder:text-muted/80 focus:bg-white focus:ring-2 ${bad ? 'border-rust focus:ring-rust/20' : 'border-line focus:border-sage focus:ring-sage/20'}`

const ContactForm = ({ onSent }) => {
    const { user } = useAuth()
    const [form, setForm] = useState({ subject: subjects[0], message: '' })
    const [touched, setTouched] = useState({})
    const [status, setStatus] = useState({ state: 'idle', error: '' })

    const errors = {
        subject: form.subject.trim().length < 3 ? 'Please choose a subject' : '',
        message: form.message.trim().length < 10 ? 'Please write at least 10 characters' : form.message.trim().length > MESSAGE_MAX ? `Please keep it under ${MESSAGE_MAX} characters` : ''
    }
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
    const blur = (k) => () => setTouched({ ...touched, [k]: true })
    const show = (k) => touched[k] && errors[k]

    const submit = async (e) => {
        e.preventDefault()
        setTouched({ subject: true, message: true })
        if (errors.subject || errors.message) return
        setStatus({ state: 'sending', error: '' })
        try {
            // Name and email are taken from your account on the server, so only these two are sent
            await api.post('/contact', { subject: form.subject.trim(), message: form.message.trim() })
            setStatus({ state: 'idle', error: '' })
            onSent(user.name.trim().split(' ')[0])
            setForm({ ...form, message: '' })
            setTouched({})
        } catch (error) {
            setStatus({ state: 'error', error: error.response ? errorMessage(error) : 'Your message could not be sent. Please check your connection and try again.' })
        }
    }

    return (
        <form onSubmit={submit} noValidate className="rounded-xl border border-line bg-white p-6 shadow-card sm:p-7">
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <Label htmlFor="c-name" hint="From your account">Aap ka naam / Full name</Label>
                    <input id="c-name" value={user.name} disabled className={`${fieldClass(false)} cursor-not-allowed text-ink/70`} />
                </div>
                <div>
                    <Label htmlFor="c-email" hint="We reply here">Email address</Label>
                    <input id="c-email" type="email" value={user.email} disabled className={`${fieldClass(false)} cursor-not-allowed text-ink/70`} />
                </div>
            </div>

            <div className="mt-5">
                <Label htmlFor="c-subject">Mauzoo / Subject</Label>
                <span className="relative block">
                    <select id="c-subject" value={form.subject} onChange={set('subject')} onBlur={blur('subject')} aria-invalid={!!show('subject')} className={`${fieldClass(show('subject'))} appearance-none pr-10`}>
                        {subjects.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <Icon name="chevronDown" size={16} className="pointer-events-none absolute right-3.5 top-1/2 mt-1 -translate-y-1/2 text-muted" />
                </span>
                {show('subject') && <p className="mt-1.5 text-[12px] text-rust">{errors.subject}</p>}
            </div>

            <div className="mt-5">
                <Label htmlFor="c-message" hint={`${form.message.length} / ${MESSAGE_MAX}`}>Paigham / Message</Label>
                <textarea id="c-message" rows={6} value={form.message} onChange={set('message')} onBlur={blur('message')} maxLength={MESSAGE_MAX}
                    placeholder="Tell us how we can help. For a booking, add the chef’s name, date and slot." aria-invalid={!!show('message')} className={`${fieldClass(show('message'))} resize-y`} />
                {show('message') && <p className="mt-1.5 text-[12px] text-rust">{errors.message}</p>}
            </div>

            {status.state === 'error' && <p role="alert" className="mt-4 rounded-lg bg-rust-soft px-4 py-3 text-[13px] text-rust-dark">{status.error}</p>}

            <div className="mt-6 flex flex-col-reverse gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-[12px] text-muted"><Icon name="checkCircle" size={15} className="text-sage" /> Goes straight to the Chef Haazir team</p>
                <button disabled={status.state === 'sending'} className="flex items-center justify-center gap-2 rounded-lg bg-sage-dark px-6 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-sage disabled:opacity-60">
                    {status.state === 'sending' ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> Sending…</> : <>Send message <Icon name="arrowRight" size={16} /></>}
                </button>
            </div>
        </form>
    )
}

// Shown instead of the form to guests
const LoginToMessage = () => (
    <div className="rounded-xl border border-line bg-white p-6 shadow-card sm:p-7">
        <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-sage-dark"><Icon name="lock" size={20} /></span>
            <div>
                <h2 className="font-serif text-[22px] leading-tight">Log in to message us</h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">We send our reply to the email on your Chef Haazir account, so please log in first. It only takes a moment.</p>
            </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <Link to="/login?next=%2Fcontact" className="flex items-center gap-2 rounded-lg bg-sage-dark px-6 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-sage">Log in <Icon name="arrowRight" size={16} /></Link>
            <Link to="/signup" className="text-[13px] font-bold text-sage-dark underline-offset-4 hover:underline">New here? Create an account</Link>
        </div>
    </div>
)

// The form for logged-in users, the login card for guests
const MessageUs = ({ onSent }) => {
    const { user, isLoading } = useAuth()
    if (isLoading) return <div className="h-80 animate-pulse rounded-xl border border-line bg-white" />
    return user ? <ContactForm onSent={onSent} /> : <LoginToMessage />
}

const SentCard = ({ name, onAgain }) => (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="rounded-xl border border-sage/30 bg-sage-soft/70 p-6">
        <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-dark text-white"><Icon name="check" size={22} strokeWidth={2.4} /></span>
            <div>
                <p className="flex flex-wrap items-center gap-2 font-serif text-[22px] leading-tight">
                    Shukriya{name ? `, ${name}` : ''}! We’ll get back to you soon.
                    <span className="rounded bg-white px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wide text-sage-dark">Sent</span>
                </p>
                <p className="mt-1.5 text-[13px] text-muted">Your message reached our team. We usually reply by email within a day.</p>
            </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sage/20 pt-4">
            <ol className="flex flex-wrap gap-x-5 gap-y-1 text-[12px] font-semibold text-sage-dark">
                <li className="flex items-center gap-1.5"><Icon name="checkCircle" size={14} /> Received</li>
                <li className="flex items-center gap-1.5 text-ink/50"><Icon name="clock" size={14} /> Team reviews</li>
                <li className="flex items-center gap-1.5 text-ink/50"><Icon name="mail" size={14} /> Reply by email</li>
            </ol>
            <button type="button" onClick={onAgain} className="text-[12px] font-bold text-sage-dark underline-offset-4 hover:underline">Send another message</button>
        </div>
    </motion.div>
)

const Faq = () => {
    const [open, setOpen] = useState(0)
    return (
        <div className="mt-7">
            <div className="flex items-baseline justify-between">
                <h2 className="font-serif text-[22px]">Frequently asked</h2>
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-rust">Instant answers</span>
            </div>
            <ul className="mt-3 space-y-2">
                {faqs.map((f, i) => {
                    const isOpen = open === i
                    return (
                        <li key={f.q} className="overflow-hidden rounded-lg border border-line bg-white">
                            <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[13.5px] font-bold">
                                {f.q}
                                <Icon name="chevronDown" size={16} className={`shrink-0 text-muted transition ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-4 text-[13px] leading-relaxed text-muted">
                                        <span className="block pb-4">{f.a}</span>
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

const Assist = ({ portal = false }) => {
    const items = [
        contact.whatsapp && { icon: 'chat', label: 'WhatsApp', value: contact.whatsapp, href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}` },
        contact.email && { icon: 'mail', label: 'Official inquiries', value: contact.email, href: `mailto:${contact.email}` },
        contact.hours && { icon: 'clock', label: 'Support hours', value: contact.hours }
    ].filter(Boolean)

    // Shortcuts to the parts of the app that already handle common requests
    const shortcuts = [
        { icon: 'calendar', label: 'Booking status or cancel', value: 'Open My Bookings', to: '/my-bookings' },
        { icon: 'chef', label: 'Cook with Chef Haazir', value: 'Sign up as a chef', to: '/signup?role=chef' },
        { icon: 'store', label: 'Browse grocery prices', value: 'City grocery stores', to: '/grocery' }
    ]

    const Row = ({ icon, label, value, href, to }) => {
        const inner = (
            <>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-sage-dark"><Icon name={icon} size={18} /></span>
                <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-muted">{label}</span>
                    <span className="block truncate text-[13.5px] font-bold text-ink">{value}</span>
                </span>
                {(href || to) && <Icon name="arrowUpRight" size={16} className="shrink-0 text-muted transition group-hover:text-rust" />}
            </>
        )
        const cls = 'group flex items-center gap-3 rounded-lg border border-line bg-white p-3.5 transition hover:border-sage/50'
        if (to) return <Link to={to} className={cls}>{inner}</Link>
        if (href) return <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className={cls}>{inner}</a>
        return <div className={cls}>{inner}</div>
    }

    return (
        <aside className="overflow-hidden rounded-xl border border-line bg-sand/70 lg:sticky lg:top-24">
            <div className="relative">
                <SafeImage src={images.chefChopping} alt="A chef preparing ingredients" className="h-36" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent" />
                <div className="absolute inset-x-5 bottom-4 text-white sm:inset-x-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">Direct assistance</p>
                    <h2 className="mt-1 font-serif text-[26px] leading-none">Concierge desk</h2>
                </div>
            </div>
            <div className="p-5 sm:p-6">
            <p className="text-[13px] text-muted">Help for home food lovers, chefs and grocery partners across Pakistan.</p>
            <div className="mt-4 space-y-2.5">
                {[...items, ...(!portal ? shortcuts : [])].map((r) => <Row key={r.label} {...r} />)}
            </div>
            {!portal && <Faq />}
            <p className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-white p-4 text-[12px] leading-relaxed text-muted">
                <Icon name="shield" size={18} className="mt-0.5 shrink-0 text-sage" />
                Every chef on Chef Haazir has a verified phone number, has signed our contract, and is approved by our team before their first booking.
            </p>
            </div>
        </aside>
    )
}

// A dish photo for each city card (falls back by position)
const cityPhoto = { Lahore: images.chickenKarahi, Karachi: images.biryaniPlatter, Islamabad: images.tikkaSkewers, Rawalpindi: images.curryNaan, Peshawar: images.tandoori, Multan: images.chanaChaat }
const spare = [images.butterChicken, images.biryaniPot, images.rotiThali, images.breakfast]

// One card per open city store, with its live number of chefs
const CityStrip = () => {
    const { data: stores = [] } = useQuery({
        queryKey: ['grocery', 'stores'],
        queryFn: async () => (await api.get('/grocery/stores')).data.stores
    })
    const counts = useQueries({
        queries: stores.map((s) => ({
            queryKey: ['stats', 'chefs', s.city],
            queryFn: async () => (await api.get('/chefs', { params: { city: s.city, limit: 1 } })).data.pagination.total
        }))
    })
    if (!stores.length) return null

    return (
        <section className="mx-auto mt-16 max-w-7xl px-4 md:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                <div>
                    <p className="eyebrow">Where we cook</p>
                    <h2 className="mt-2 font-serif text-[30px] tracking-tight">Our city kitchens</h2>
                </div>
                <Link to="/grocery" className="flex items-center gap-1.5 text-[13px] font-semibold hover:text-rust">All city stores <Icon name="arrowRight" size={15} /></Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {stores.map((s, i) => (
                    <Reveal key={s._id} delay={i * 0.06}>
                        <Link to={`/chefs?city=${encodeURIComponent(s.city)}`} className="group block h-full overflow-hidden rounded-xl border border-line bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift">
                            <div className="relative">
                                <SafeImage src={cityPhoto[s.city] || spare[i % spare.length]} alt={`Home food in ${s.city}`} className="h-40" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                                <h3 className="absolute bottom-3 left-5 font-serif text-[28px] text-white">{s.city}</h3>
                                <span className="absolute right-3 top-3 rounded bg-white/95 px-2 py-0.5 text-[10px] font-bold text-sage-dark">City store</span>
                            </div>
                            <div className="p-5">
                                <p className="text-[13px] text-muted">{s.name} · groceries delivered to your chef</p>
                                <p className="mt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.12em] text-rust">
                                    {counts[i]?.data !== undefined ? `${counts[i].data} verified ${counts[i].data === 1 ? 'chef' : 'chefs'}` : 'Verified chefs'}
                                    <Icon name="arrowRight" size={14} className="transition group-hover:translate-x-1" />
                                </p>
                            </div>
                        </Link>
                    </Reveal>
                ))}
            </div>
        </section>
    )
}

const Contact = ({ portal = false }) => {
    const [sentTo, setSentTo] = useState(null)

    if (portal) return (
        <div className="pb-10">
            <header className="mb-6"><p className="eyebrow">Partner support</p><h1 className="mt-1 font-serif text-[34px] font-semibold sm:text-[40px]">Help &amp; Concierge</h1><p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">Contact the Chef Haazir partner team about your account, bookings, schedule or earnings. We usually reply within a day.</p></header>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)] xl:items-start"><div className="space-y-4"><MessageUs onSent={setSentTo}/><AnimatePresence>{sentTo !== null && <SentCard name={sentTo} onAgain={() => setSentTo(null)}/>}</AnimatePresence></div><Assist portal/></div>
        </div>
    )

    return (
        <div className="pb-20">
            <GreenHero
                pill="Rabta & concierge"
                pulse
                title={<>Baat karein, <Accent>hum sun rahe hain.</Accent></>}
                text="Planning a dawat, need help with a booking, or want to cook with us as a chef? Write to us and a real person from the Chef Haazir team will reply."
                stats={[['1 day', 'Usual reply time'], ['15 min', 'Chef reply to bookings'], ['1.5 hrs', 'Free cancel before slot']]}
                checks={[['calendar', 'Booking help'], ['users', 'Dawat & events'], ['chef', 'Chef partners'], ['store', 'Grocery stores']]}
                photo={{ src: images.cookingTogether, alt: 'Two people cooking together in a home kitchen' }}
                card={
                    <>
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A9189]">Quick answers</p>
                        <ul className="mt-2 space-y-1">
                            {[['/my-bookings', 'calendar', 'Booking status or cancel'], ['/signup?role=chef', 'chef', 'Sign up as a chef'], ['/grocery', 'basket', 'Grocery prices by city']].map(([to, icon, label]) => (
                                <li key={to}>
                                    <Link to={to} className="group flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-[12px] font-semibold hover:bg-[#F5F0E4]">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C2E35A]"><Icon name={icon} size={12} /></span>
                                        <span className="flex-1">{label}</span>
                                        <Icon name="arrowRight" size={13} className="text-[#8A9189] transition group-hover:translate-x-0.5" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </>
                }
            />
            <div className="mx-auto max-w-7xl px-4 pt-10 md:px-8">
                <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
                    <div className="space-y-5">
                        <MessageUs onSent={setSentTo} />
                        <AnimatePresence>{sentTo !== null && <SentCard name={sentTo} onAgain={() => setSentTo(null)} />}</AnimatePresence>
                    </div>
                    <Assist />
                </div>
            </div>
            <CityStrip />
        </div>
    )
}

export default Contact
