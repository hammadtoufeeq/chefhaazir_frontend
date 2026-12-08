import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import api, { errorMessage } from '../lib/api'
import cities from '../constants/cities'
import { groceryCategories, categoryStyle, categoryImage, FREE_DELIVERY_FROM, DELIVERY_FEE } from '../constants/grocery'
import { useCity } from '../context/CityContext'
import Icon from '../components/Icon'
import Pagination from '../components/Pagination'
import GreenHero, { Accent } from '../components/GreenHero'
import SafeImage from '../components/SafeImage'
import { images } from '../constants/images'

const PAGE_SIZE = 12

const unitLine = (unit) => `Sold per ${unit}`

// Item card styled like ChefCard
const ItemCard = ({ item, onOpen }) => {
    const style = categoryStyle[item.category] || categoryStyle.Other
    const img = categoryImage[item.category] || categoryImage.Other
    const out = !item.inStock

    return (
        <motion.article
            whileHover={{ y: -5 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="flex h-full flex-col rounded-2xl border border-[#E9E3D3] bg-white p-3 shadow-card"
        >
            <button type="button" onClick={() => onOpen(item)} className="group relative block overflow-hidden rounded-xl text-left">
                <SafeImage src={img} alt={item.name} className="h-44" imgClassName="transition duration-700 group-hover:scale-105" />
                <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${out ? 'bg-white/80 text-[#A3410F]' : 'bg-[#C2E35A] text-[#17392C]'}`}>
                    {out ? 'Out of stock' : 'In stock'}
                </span>
                <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#17392C] backdrop-blur-sm">
                    <Icon name="basket" size={12} /> {item.category}
                </span>
            </button>
            <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                <h3 className="font-serif text-[19px] font-semibold text-[#17392C]">{item.name}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#5E6B63]">{unitLine(item.unit)}</p>
                <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#EFE9DA] pt-4 mt-4">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A9189]">Price</p>
                        <p className="whitespace-nowrap text-[18px] font-bold leading-tight text-[#17392C]">
                            Rs {item.price.toLocaleString()} <span className="text-[11px] font-normal text-[#8A9189]">/ {item.unit}</span>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => onOpen(item)}
                        disabled={out}
                        className="group/btn flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#17392C] px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-[#0F2A20] disabled:opacity-50"
                    >
                        {out ? 'Unavailable' : <>Add <Icon name="plus" size={14} className="transition group-hover/btn:translate-x-0.5" /></>}
                    </button>
                </div>
            </div>
        </motion.article>
    )
}

const steps = [
    { icon: 'chef', text: 'Pick a chef and a 2-hour slot' },
    { icon: 'basket', text: 'Add this item on the booking form' },
    { icon: 'truck', text: 'It reaches your chef before the slot' }
]

const BookChefFirst = ({ item, city, storeName, onClose }) => {
    const closeRef = useRef(null)

    useEffect(() => {
        if (!item) return
        closeRef.current?.focus()
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', onKey)
        const { overflow } = document.body.style
        document.body.style.overflow = 'hidden'
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow }
    }, [item, onClose])

    const style = item && (categoryStyle[item.category] || categoryStyle.Other)
    const img = item && (categoryImage[item.category] || categoryImage.Other)

    return (
        <AnimatePresence>
            {item && (
                <motion.div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="absolute inset-0 bg-[#17392C]/50 backdrop-blur-[2px]" onClick={onClose} />
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="book-first-title"
                        initial={{ y: 40, opacity: 0, scale: 0.98 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 30, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="relative w-full max-w-md overflow-hidden rounded-t-2xl bg-white shadow-lift sm:rounded-2xl"
                    >
                        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#17392C] shadow-sm hover:bg-white">
                            <Icon name="close" size={16} strokeWidth={2.2} />
                        </button>

                        <div className="relative h-40">
                            <SafeImage src={img} alt={item.name} className="h-full" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#17392C]/80 to-transparent" />
                            <div className="absolute bottom-4 left-4 text-white">
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/70">{item.category}</p>
                                <p className="font-serif text-[24px] leading-tight">{item.name}</p>
                                <p className="mt-0.5 text-[14px]"><span className="font-bold text-[#C2E35A]">Rs {item.price.toLocaleString()}</span> <span className="text-white/70">/ {item.unit}</span></p>
                            </div>
                        </div>

                        <div className="p-6">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A3410F]/10 text-[#A3410F]"><Icon name="chef" size={22} /></span>
                            <h2 id="book-first-title" className="mt-4 font-serif text-[26px] font-semibold leading-tight text-[#17392C]">Book a chef first</h2>
                            <p className="mt-2 text-[14px] leading-relaxed text-[#5E6B63]">
                                {item.inStock
                                    ? <>Groceries from {storeName} aren’t sold on their own. They come with a chef booking, and your chef brings them to your kitchen.</>
                                    : <>This item is out of stock right now. Groceries come with a chef booking, so pick a chef and add what’s available on the booking form.</>}
                            </p>

                            <ol className="mt-5 space-y-3">
                                {steps.map((s, i) => (
                                    <li key={s.text} className="flex items-center gap-3 text-[13.5px]">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D3F0DE] text-[12px] font-bold text-[#17392C]">{i + 1}</span>
                                        <Icon name={s.icon} size={16} className="text-[#5E6B63]" />
                                        {s.text}
                                    </li>
                                ))}
                            </ol>

                            <p className="mt-5 rounded-lg bg-[#FAF6EE] px-3.5 py-2.5 text-[12px] text-[#5E6B63]">
                                Free delivery from Rs {FREE_DELIVERY_FROM}, otherwise Rs {DELIVERY_FEE}. Pay the chef in cash with their fee.
                            </p>

                            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
                                <button type="button" onClick={onClose} className="rounded-full border border-[#E9E3D3] px-5 py-3 text-[14px] font-semibold text-[#17392C] hover:border-[#17392C]/30 sm:flex-1">Keep browsing</button>
                                <Link to={`/chefs?city=${encodeURIComponent(city)}`} className="flex items-center justify-center gap-2 rounded-full bg-[#17392C] px-5 py-3 text-[14px] font-bold text-white hover:bg-[#0F2A20] sm:flex-[1.4]">
                                    Find a chef in {city} <Icon name="arrowRight" size={15} />
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

const GroceryStore = () => {
    const { city: rawCity } = useParams()
    const city = cities.find((c) => c.toLowerCase() === decodeURIComponent(rawCity).toLowerCase())
    const { setCity } = useCity()
    const [params, setParams] = useSearchParams()
    const category = params.get('category') || ''
    const search = params.get('search') || ''
    const page = Math.max(1, Number(params.get('page')) || 1)
    const [term, setTerm] = useState(search)
    const [picked, setPicked] = useState(null)
    const closePicked = useCallback(() => setPicked(null), [])

    useEffect(() => { if (city) setCity(city) }, [city])
    useEffect(() => setTerm(search), [search])

    const update = (next) => {
        const p = new URLSearchParams({ category, search, ...next })
        ;[...p.keys()].forEach((k) => { if (!p.get(k) || (k === 'page' && p.get(k) === '1')) p.delete(k) })
        setParams(p)
    }

    useEffect(() => {
        const t = setTimeout(() => { if (term.trim() !== search) update({ search: term.trim(), page: '1' }) }, 350)
        return () => clearTimeout(t)
    }, [term])

    const query = { city, category: category || undefined, search: search || undefined, page, limit: PAGE_SIZE }
    const { data, isLoading, isError, error, isFetching, refetch } = useQuery({
        queryKey: ['grocery', 'items', query],
        queryFn: async () => (await api.get('/grocery/items', { params: query })).data,
        enabled: !!city,
        placeholderData: keepPreviousData
    })

    const { data: allCount } = useQuery({
        queryKey: ['grocery', 'count', city],
        queryFn: async () => (await api.get('/grocery/items', { params: { city, limit: 1 } })).data.pagination?.total ?? 0,
        enabled: !!city
    })

    if (!city) {
        return (
            <div className="mx-auto max-w-xl px-4 py-24 text-center">
                <h1 className="font-serif text-4xl font-semibold text-[#17392C]">City not found</h1>
                <Link to="/grocery" className="mt-6 inline-flex rounded-full bg-[#17392C] px-5 py-2.5 font-semibold text-white">See all city stores</Link>
            </div>
        )
    }

    const store = data?.store
    const noStore = data && !store
    const total = data?.pagination.total ?? 0
    const chefsLink = `/chefs?city=${encodeURIComponent(city)}`
    const storeName = store?.name || `${city} store`
    const from = (page - 1) * PAGE_SIZE + 1
    const to = Math.min(page * PAGE_SIZE, total)

    return (
        <div className="bg-[#FAF6EE]">
            <GreenHero
                pill={noStore ? `Coming soon in ${city}` : `Open in ${city}`}
                title={store ? <>{store.name} <Accent>in {city}.</Accent></> : <>Grocery <Accent>in {city}.</Accent></>}
                text={noStore ? "There is no grocery store here yet. You can still book a chef in your city, and they'll cook with the groceries you have at home." : `Browse the pantry and add items on your booking form. ${storeName} packs your order and delivers it to the chef's home before your slot.`}
                stats={store ? [[allCount || '—', 'Items available'], [`Rs ${FREE_DELIVERY_FROM}`, 'Free delivery from'], ['1', 'Approved store']] : []}
                checks={[['lock', 'Prices locked at booking'], ['truck', 'Delivered to your chef'], ['wallet', 'Cash after the meal']]}
                photo={store ? {
                    src: images.supermarket,
                    alt: 'Fresh groceries at our store',
                    tag: 'Fresh every morning',
                    badge: ['clock', 'Packed once confirmed'],
                    time: 'Before your slot',
                    caption: ['Everything your chef needs.', '']
                } : undefined}
            >
                {!noStore && (
                    <div className="rounded-2xl bg-white p-3 text-[#17392C] shadow-lift">
                        <label className="relative flex items-center">
                            <Icon name="search" size={17} className="pointer-events-none absolute left-4 text-[#8A9189]" />
                            <input
                                value={term}
                                onChange={(e) => setTerm(e.target.value)}
                                maxLength={50}
                                placeholder={`Search atta, rice, ghee in ${storeName}...`}
                                className="w-full rounded-xl bg-[#FAF6EE] py-3.5 pl-11 pr-11 text-[13px] outline-none transition placeholder:text-[#8A9189] focus:bg-[#F5F0E4]"
                            />
                            {term && (
                                <button type="button" onClick={() => setTerm('')} aria-label="Clear search" className="absolute right-3.5 text-[#8A9189] hover:text-[#17392C]">
                                    <Icon name="xCircle" size={17} />
                                </button>
                            )}
                        </label>
                    </div>
                )}
            </GreenHero>

            <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 md:px-8">
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[12px] text-[#8A9189]">
                    <Link to="/" className="hover:text-[#A3410F]">Home</Link>
                    <Icon name="chevronDown" size={12} className="-rotate-90" />
                    <Link to="/grocery" className="hover:text-[#A3410F]">Grocery Store</Link>
                    <Icon name="chevronDown" size={12} className="-rotate-90" />
                    <span className="font-semibold text-[#17392C]">{storeName}</span>
                </nav>

                {noStore ? (
                    <div className="mt-10 rounded-2xl border border-dashed border-[#E9E3D3] bg-white px-6 py-14 text-center">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#A3410F]/10 text-[#A3410F]"><Icon name="store" size={26} /></span>
                        <p className="mt-5 font-serif text-2xl font-semibold text-[#17392C]">No grocery store in {city} yet</p>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-[#5E6B63]">You can still book a chef in {city}. They will cook with the groceries you have at home.</p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <Link to={chefsLink} className="rounded-full bg-[#17392C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F2A20]">Find chefs in {city}</Link>
                            <Link to="/grocery" className="rounded-full border border-[#E9E3D3] bg-white px-6 py-2.5 text-sm font-semibold text-[#17392C] hover:border-[#17392C]/30">Other city stores</Link>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Category chips styled like Chefs.jsx */}
                        <div className="-mx-4 mt-6 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
                            <div className="flex w-max items-center gap-2 md:w-auto md:flex-wrap">
                                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#8A9189]">Categories</span>
                                <button type="button" onClick={() => update({ category: '', page: '1' })} className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-semibold transition ${!category ? 'bg-[#17392C] text-white' : 'border border-[#E9E3D3] bg-white text-[#17392C] hover:border-[#17392C]/30'}`}>All {allCount !== undefined ? `(${allCount})` : ''}</button>
                                {groceryCategories.map((c) => {
                                    const on = category === c
                                    return (
                                        <button key={c} type="button" aria-pressed={on} onClick={() => update({ category: c, page: '1' })}
                                            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-semibold transition ${on ? 'bg-[#17392C] text-white' : 'border border-[#E9E3D3] bg-white text-[#17392C] hover:border-[#17392C]/30'}`}>
                                            {c}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Results header */}
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="font-serif text-[22px] font-semibold text-[#17392C]">
                                    {isLoading ? 'Loading items…' : total ? `${total} ${total === 1 ? 'item' : 'items'} at ${storeName}` : `No items found`}
                                </h2>
                                <p className="mt-0.5 text-[12px] text-[#8A9189]">
                                    {total ? `Showing ${from}–${to}` : 'Try changing a filter'}{category && ` · ${category}`}{search && ` · matching "${search}"`}
                                    {isFetching && !isLoading && <span className="ml-2 inline-flex items-center gap-1"><span className="h-3 w-3 animate-spin rounded-full border-2 border-[#17392C] border-t-transparent" /> updating</span>}
                                </p>
                            </div>
                        </div>

                        {isError ? (
                            <div className="mt-5 rounded-2xl border border-[#E9E3D3] bg-white p-10 text-center shadow-card">
                                <p className="font-serif text-2xl font-semibold text-[#17392C]">Couldn’t load the items</p>
                                <p className="mt-2 text-sm text-[#5E6B63]">{errorMessage(error)}</p>
                                <button type="button" onClick={() => refetch()} className="mt-5 rounded-full bg-[#17392C] px-5 py-2.5 text-sm font-semibold text-white">Try again</button>
                            </div>
                        ) : (
                            <div className={`mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 transition-opacity ${isFetching && !isLoading ? 'opacity-60' : ''}`}>
                                {isLoading && Array.from({ length: 8 }, (_, i) => <div key={i} className="h-[380px] animate-pulse rounded-2xl bg-[#F5F0E4]" />)}
                                <AnimatePresence mode="popLayout">
                                    {data?.items.map((item, i) => (
                                        <motion.div key={item._id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 12) * 0.03 }}>
                                            <ItemCard item={item} onOpen={setPicked} />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}

                        {data && data.items.length === 0 && (
                            <div className="mt-5 rounded-2xl border border-dashed border-[#E9E3D3] bg-white px-6 py-12 text-center">
                                <p className="font-serif text-2xl font-semibold text-[#17392C]">Nothing found</p>
                                <p className="mt-2 text-sm text-[#5E6B63]">Try another word or category.</p>
                                <button type="button" onClick={() => { setTerm(''); update({ category: '', search: '', page: '1' }) }} className="mt-5 rounded-full bg-[#17392C] px-5 py-2.5 text-sm font-semibold text-white">Show all items</button>
                            </div>
                        )}

                        {total > 0 && (
                            <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E9E3D3] pt-6 sm:flex-row">
                                <p className="text-[13px] text-[#8A9189]">Showing {from} to {to} of {total} products</p>
                                <Pagination className="justify-center" page={page} totalPages={data?.pagination.totalPages ?? 0} onPage={(p) => { update({ page: String(p) }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
                            </div>
                        )}
                    </>
                )}
            </div>
            <BookChefFirst item={picked} city={city} storeName={storeName} onClose={closePicked} />
        </div>
    )
}

export default GroceryStore