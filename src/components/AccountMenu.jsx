import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth, homeFor } from '../context/AuthContext'
import Icon from './Icon'
import Avatar from './Avatar'

const AccountMenu = ({ user, logout, dark = false }) => {
    const [open, setOpen] = useState(false)
    const [coords, setCoords] = useState({ top: 0, right: 0 })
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
            <button
                ref={buttonRef}
                type="button"
                onClick={handleOpen}
                aria-label="Account menu"
                aria-expanded={open}
                className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold shadow-sm transition ${
                    dark
                        ? 'bg-[#F2C08F] text-[#17392C] ring-2 ring-white/15 hover:bg-[#F6CFA6]'
                        : 'bg-rust text-white ring-2 ring-white/15 hover:bg-rust-dark'
                }`}
            >
                <Avatar src={user.avatar} name={user.name} className="h-9 w-9 text-[12px]" tone={dark ? 'bg-[#F2C08F] text-[#17392C]' : 'bg-rust text-white'} />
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
                            <Link
                                to={homeFor[user.role]?.to || '/'}
                                onClick={() => setOpen(false)}
                                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-sand"
                            >
                                <Icon name={user.role === 'user' ? 'calendar' : user.role === 'chef' ? 'chef' : user.role === 'admin' ? 'shield' : 'store'} size={16} />
                                {homeFor[user.role]?.label}
                            </Link>
                            <Link
                                to="/settings"
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-sand"
                            >
                                <Icon name="settings" size={16} /> Settings
                            </Link>
                            <button
                                type="button"
                                onClick={() => { logout(); setOpen(false); navigate('/') }}
                                className="flex w-full items-center gap-2 rounded-lg border-t border-line mt-1 pt-2 px-3 py-2 text-sm text-rust hover:bg-rust-soft"
                            >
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

export default AccountMenu