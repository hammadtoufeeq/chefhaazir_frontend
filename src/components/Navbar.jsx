import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import api from '../lib/api'
import Logo from './Logo'
import Icon from './Icon'
import CityPicker from './CityPicker'
import { useAuth, homeFor } from '../context/AuthContext'

const links = [
    { to: '/', label: 'Home' },
    { to: '/chefs', label: 'Find Chefs' },
    { to: '/grocery', label: 'Grocery Store' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' }
]

const initials = (name = '') => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

const SearchButton = () => {
    const [open, setOpen] = useState(false)
    const [term, setTerm] = useState('')
    const [coords, setCoords] = useState({ top: 0, left: 0 })
    const navigate = useNavigate()
    const inputRef = useRef(null)
    const buttonRef = useRef(null)
    const formRef = useRef(null)

    useEffect(() => { if (open) inputRef.current?.focus() }, [open])

    const handleOpen = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect()
            setCoords({ top: rect.bottom + 8, left: rect.left })
        }
        setOpen(!open)
    }

    useEffect(() => {
        if (!open) return
        const close = (e) => {
            if (!buttonRef.current?.contains(e.target) && !formRef.current?.contains(e.target)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', close)
        return () => document.removeEventListener('mousedown', close)
    }, [open])

    const submit = (e) => {
        e.preventDefault()
        const q = term.trim()
        navigate(q ? `/chefs?search=${encodeURIComponent(q)}` : '/chefs')
        setOpen(false)
        setTerm('')
    }

    return (
        <div ref={buttonRef} className="relative">
            <button type="button" onClick={handleOpen} aria-label="Search chefs" className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/85 transition hover:border-white/35 hover:bg-white/10">
                <Icon name="search" size={15} />
            </button>
            {createPortal(
                <AnimatePresence>
                    {open && (
                        <motion.form
                            ref={formRef}
                            onSubmit={submit}
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.15 }}
                            style={{ top: coords.top, left: coords.left }}
                            className="fixed z-[100] flex w-72 items-center gap-2 rounded-2xl border border-line bg-white p-2 shadow-lift"
                        >
                            <input
                                ref={inputRef}
                                value={term}
                                onChange={(e) => setTerm(e.target.value)}
                                onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
                                placeholder="Search a chef by name"
                                className="min-w-0 flex-1 rounded-lg bg-sand px-3 py-2 text-sm outline-none placeholder:text-muted focus:ring-2 focus:ring-sage/30"
                            />
                            <button className="rounded-lg bg-sage px-3 py-2 text-sm font-semibold text-white">Go</button>
                        </motion.form>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    )
}

const CustomerNotificationsBell = ({ user, showToast = true }) => {
    const userKey = user?.id || user?.email || 'customer'
    const storageKey = `chefhaazir-read-notifications:${userKey}`
    const [open, setOpen] = useState(false)
    const [toast, setToast] = useState(null)
    const containerRef = useRef(null)
    const seenRef = useRef(null)
    const [unreadIds, setUnreadIds] = useState(() => {
        try { return JSON.parse(localStorage.getItem(storageKey) || '[]') } catch { return [] }
    })
    const { data: count = 0 } = useQuery({
        queryKey: ['booking-notifications', userKey],
        queryFn: async () => (await api.get('/bookings/notifications')).data.notifications ?? [],
        enabled: !!user,
        staleTime: 10_000,
        refetchInterval: 20_000,
        refetchOnWindowFocus: true
    })
    const notifications = count || []

    useEffect(() => {
        if (!containerRef.current) return
        const close = (event) => { if (!containerRef.current?.contains(event.target)) setOpen(false) }
        document.addEventListener('mousedown', close)
        return () => document.removeEventListener('mousedown', close)
    }, [])

    useEffect(() => {
        if (!count) return
        const ids = new Set(count.map((notification) => String(notification.bookingId)))
        if (seenRef.current === null) {
            seenRef.current = ids
            return
        }
        const fresh = count.filter((notification) => !seenRef.current.has(String(notification.bookingId)))
        ids.forEach((id) => seenRef.current.add(id))
        if (fresh.length) {
            setUnreadIds((previous) => {
                const next = [...new Set([...previous, ...fresh.map((notification) => String(notification.bookingId))])]
                try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* storage can be disabled */ }
                return next
            })
            if (showToast) setToast(fresh[0])
        }
    }, [count, storageKey, showToast])

    useEffect(() => {
        if (!toast) return
        const timeout = setTimeout(() => setToast(null), 8_000)
        return () => clearTimeout(timeout)
    }, [toast])

    const markRead = (bookingId) => {
        const next = unreadIds.filter((id) => id !== String(bookingId))
        setUnreadIds(next)
        try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* storage can be disabled */ }
    }
    const markAllRead = () => {
        setUnreadIds([])
        try { localStorage.setItem(storageKey, '[]') } catch { /* storage can be disabled */ }
    }

    return (
        <>
            <div ref={containerRef} className="relative">
                <button type="button" onClick={() => { setOpen((value) => !value); markAllRead() }} aria-label={`${unreadIds.length} new booking notifications`} aria-expanded={open} className="relative flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2E35A]"><Icon name="bell" size={19}/>{unreadIds.length > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rust px-1 text-[9px] font-bold text-white ring-2 ring-[#0F2A20]">{unreadIds.length > 9 ? '9+' : unreadIds.length}</span>}</button>
                <AnimatePresence>{open && <motion.section initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} role="dialog" aria-label="Booking notifications" className="absolute right-0 top-full z-50 mt-2 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-line bg-white shadow-lift"><div className="flex items-center justify-between border-b border-line px-4 py-3"><div><p className="font-serif text-lg font-semibold">Notifications</p><p className="text-[10px] text-muted">Chef booking updates</p></div><Link to="/my-bookings" onClick={() => setOpen(false)} className="text-[10px] font-bold text-rust hover:underline">My bookings</Link></div>{notifications.length ? <ul className="max-h-80 divide-y divide-line overflow-y-auto">{notifications.map((notification) => { const unread = unreadIds.includes(String(notification.bookingId)); const isCancelled = notification.bookingStatus === 'cancelled'; return <li key={notification.bookingId}><Link to={`/my-bookings/${notification.bookingId}`} onClick={() => { markRead(notification.bookingId); setOpen(false) }} className="flex gap-3 px-4 py-3 transition hover:bg-stone-50"><span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${isCancelled ? 'bg-rust-soft text-rust' : unread ? 'bg-sage-soft text-sage-dark' : 'bg-stone-100 text-muted'}`}><Icon name={isCancelled ? 'xCircle' : 'checkCircle'} size={16}/></span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><strong className={`text-[11px] ${isCancelled ? 'text-rust' : 'text-ink'}`}>{notification.title || (isCancelled ? 'Chef cancelled' : 'Chef accepted')}</strong>{unread && <span className="h-1.5 w-1.5 rounded-full bg-rust"/>}</span><span className="mt-0.5 block text-[11px] text-muted">{notification.message || `${notification.chefName} ${isCancelled ? 'cancelled' : 'accepted'} your booking for ${notification.date} · ${notification.slot}`}</span></span></Link></li> })}</ul> : <p className="px-4 py-8 text-center text-[12px] text-muted">When a chef accepts or cancels a booking, updates will appear here.</p>}</motion.section>}</AnimatePresence>
            </div>
            {createPortal(<AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} role="status" aria-live="polite" className="fixed right-4 top-20 z-[70] w-[min(380px,calc(100vw-32px))] rounded-xl border border-line bg-white p-4 shadow-lift sm:right-6"><div className="flex items-start gap-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toast.bookingStatus === 'cancelled' ? 'bg-rust-soft text-rust' : 'bg-sage-soft text-sage-dark'}`}><Icon name={toast.bookingStatus === 'cancelled' ? 'xCircle' : 'checkCircle'} size={18}/></span><div className="min-w-0 flex-1"><p className={`text-[12px] font-bold ${toast.bookingStatus === 'cancelled' ? 'text-rust' : 'text-ink'}`}>{toast.title || (toast.bookingStatus === 'cancelled' ? 'Chef cancelled your booking' : 'Chef accepted your booking')}</p><p className="mt-1 text-[11px] text-muted">{toast.message || `${toast.chefName} · ${toast.date} · ${toast.slot}`}</p><Link to={`/my-bookings/${toast.bookingId}`} onClick={() => setToast(null)} className="mt-2 inline-flex text-[10px] font-bold text-rust hover:underline">View booking details →</Link></div><button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification" className="rounded p-1 text-muted hover:bg-stone-100"><Icon name="close" size={14}/></button></div></motion.div>}</AnimatePresence>, document.body)}
        </>
    )
}

import ChefNotificationsBell from './ChefNotificationsBell'

const Bell = ({ role, user, showToast }) => {
    if (role === 'user') return <CustomerNotificationsBell user={user} showToast={showToast} />
    if (role === 'chef') return <ChefNotificationsBell user={user} showToast={showToast} dark={true} />
    return null
}

// FIXED: Account Menu with createPortal
const AccountMenu = ({ user, logout }) => {
    const [open, setOpen] = useState(false)
    const [coords, setCoords] = useState({ top: 0, left: 0 })
    const buttonRef = useRef(null)
    const menuRef = useRef(null)
    const navigate = useNavigate()

    const handleOpen = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect()
            setCoords({ top: rect.bottom + 8, right: window.innerWidth - rect.right })
        }
        setOpen(!open)
    }

    useEffect(() => {
        if (!open) return
        const close = (e) => {
            if (!buttonRef.current?.contains(e.target) && !menuRef.current?.contains(e.target)) setOpen(false)
        }
        const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
        document.addEventListener('mousedown', close)
        document.addEventListener('keydown', esc)
        return () => {
            document.removeEventListener('mousedown', close)
            document.removeEventListener('keydown', esc)
        }
    }, [open])

    return (
        <div className="relative">
            <button ref={buttonRef} type="button" onClick={handleOpen} aria-label="Account menu" aria-expanded={open} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2C08F] text-[12px] font-bold text-[#17392C] shadow-sm ring-2 ring-white/15 transition hover:bg-[#F6CFA6]">
                {initials(user.name)}
            </button>
            {createPortal(
                <AnimatePresence>
                    {open && (
                        <motion.div
                            ref={menuRef}
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.15 }}
                            style={{ top: coords.top, right: coords.right }}
                            className="fixed z-[100] w-56 rounded-2xl border border-line bg-white p-2 shadow-lift"
                        >
                            <div className="border-b border-line px-3 pb-2.5 pt-1.5">
                                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                                <p className="truncate text-xs text-muted">{user.email}</p>
                            </div>
                            <Link to={homeFor[user.role]?.to || '/'} onClick={() => setOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-sand">
                                <Icon name={user.role === 'user' ? 'calendar' : 'chef'} size={16} />
                                {homeFor[user.role]?.label}
                            </Link>
                            <Link to="/settings" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-sand">
                                <Icon name="settings" size={16} /> Settings
                            </Link>
                            <button type="button" onClick={() => { logout(); setOpen(false); navigate('/') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rust hover:bg-rust-soft border-t border-line mt-1 pt-2">
                                <Icon name="logout" size={16} /> Log out
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    )
}

const Navbar = () => {
    const [open, setOpen] = useState(false)
    const { user, isLoading, logout } = useAuth()
    const location = useLocation()

    useEffect(() => setOpen(false), [location.pathname])

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0F2A20]/95 text-white backdrop-blur-md">
            <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
                <div className="flex items-center gap-5">
                    <Logo dark />
                    <div className="hidden items-center gap-2 lg:flex">
                        <CityPicker />
                        <SearchButton />
                    </div>
                </div>

                <ul className="hidden items-center gap-6 xl:gap-8 lg:flex">
                    {links.map((link) => (
                        <li key={link.to}>
                            <NavLink to={link.to} end={link.to === '/'} className={({ isActive }) => `relative block py-2 text-[14px] transition-colors hover:text-white ${isActive ? 'font-bold text-[#F2C08F]' : 'font-medium text-white/70'}`}>
                                {({ isActive }) => (
                                    <>
                                        {link.label}
                                        {isActive && <motion.span layoutId="nav-underline" className="absolute -bottom-[13px] left-0 h-[2px] w-full bg-[#F2C08F]" />}
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                <div className="hidden items-center gap-2 lg:flex">
                    {isLoading ? (
                        <span className="h-10 w-40 animate-pulse rounded-lg bg-white/10" />
                    ) : user ? (
                        <>
                            <Link to={homeFor[user.role]?.to || '/'} className="rounded-lg bg-[#D3F0DE] px-4 py-2.5 text-[13px] font-bold text-[#17392C] transition hover:bg-[#C2E35A]">
                                {homeFor[user.role]?.label}
                            </Link>
                            <Bell role={user.role} user={user} />
                            <AccountMenu user={user} logout={logout} />
                        </>
                    ) : (
                        <>
                            <Link to="/signup?role=chef" className="rounded-lg bg-[#D3F0DE] px-4 py-2.5 text-[13px] font-bold text-[#17392C] transition hover:bg-[#C2E35A]">
                                Become a Chef
                            </Link>
                            <Link to="/login" className="ml-1 flex items-center gap-2 rounded-full py-1 pl-3 pr-1 text-[13px] font-semibold text-white/90 transition hover:bg-white/10">
                                Log in
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2C08F] text-[#17392C] ring-2 ring-white/15">
                                    <Icon name="user" size={17} />
                                </span>
                            </Link>
                        </>
                    )}
                </div>

                <button type="button" onClick={() => setOpen(!open)} className="rounded-lg p-2 text-white lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
                    <Icon name={open ? 'close' : 'menu'} size={24} strokeWidth={2} />
                </button>
            </nav>

            <AnimatePresence>
                {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-white/10 bg-[#0F2A20] lg:hidden">
                        <div className="flex flex-col gap-1 px-4 py-4">
                            <div className="mb-2 flex items-center gap-2">
                                <CityPicker />
                                <SearchButton />
                            </div>
                            {links.map((link) => (
                                <NavLink key={link.to} to={link.to} end={link.to === '/'} className={({ isActive }) => `rounded-lg px-3 py-2.5 font-semibold ${isActive ? 'bg-white/10 text-[#F2C08F]' : 'text-white/85'}`}>
                                    {link.label}
                                </NavLink>
                            ))}
                            {user && (
                                <Link to="/settings" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-white/85">
                                    Settings
                                </Link>
                            )}
                            <div className="mt-3 flex gap-3">
                                {user ? (
                                    <>
                                        {(user.role === 'user' || user.role === 'chef') && <Bell role={user.role} user={user} showToast={false} />}
                                        <Link to={homeFor[user.role]?.to || '/'} className="flex-1 rounded-lg bg-[#D3F0DE] py-2.5 text-center font-semibold text-[#17392C]">{homeFor[user.role]?.label}</Link>
                                        <button type="button" onClick={() => logout()} className="flex-1 rounded-lg border border-white/25 py-2.5 font-semibold text-white">Log out</button>
                                    </>
                                ) : (
                                    <>
                                        <Link to="/signup?role=chef" className="flex-1 rounded-lg bg-[#D3F0DE] py-2.5 text-center font-semibold text-[#17392C]">Become a Chef</Link>
                                        <Link to="/login" className="flex-1 rounded-lg bg-[#F2C08F] py-2.5 text-center font-semibold text-[#17392C]">Login</Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    )
}

export default Navbar