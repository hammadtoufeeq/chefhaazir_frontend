import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../lib/api'
import cities from '../constants/cities'
import { images } from '../constants/images'
import { FREE_DELIVERY_FROM, DELIVERY_FEE } from '../constants/grocery'
import SafeImage from '../components/SafeImage'
import Icon from '../components/Icon'
import GreenHero, { Accent } from '../components/GreenHero'

const storeLink = (city) => `/grocery/${encodeURIComponent(city)}`

const StoreCard = ({ store }) => (
    <Link to={storeLink(store.city)} className="group flex flex-col h-full overflow-hidden rounded-2xl border border-[#E9E3D3] bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
        <div className="relative h-56 w-full bg-[#F5F0E4]">
            <SafeImage src={images.spiceBowls} alt={`${store.name} groceries`} className="h-full" imgClassName="transition duration-500 group-hover:scale-105" />
            <div className="absolute left-3 top-3 flex gap-2">
                <span className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#17392C] shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2E35A]"></span> Verified
                </span>
            </div>
            <div className="absolute bottom-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#17392C] shadow-sm backdrop-blur-sm">
                {store.city}
            </div>
        </div>
        <div className="flex flex-1 flex-col p-5">
            <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-[20px] font-semibold text-[#17392C] leading-tight">{store.name}</h3>
            </div>
            <p className="mt-1.5 text-[12px] text-[#8A9189]">{store.city} · Fresh Pantry</p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#5E6B63] line-clamp-2">
                Atta, rice, meat, sabzi, masalas, and dairy for chefs cooking in {store.city}. Delivered directly to your chef.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-[#FAF6EE] px-2.5 py-1 text-[11px] font-medium text-[#5E6B63]">Basmati Rice</span>
                <span className="rounded-full bg-[#FAF6EE] px-2.5 py-1 text-[11px] font-medium text-[#5E6B63]">Desi Ghee</span>
                <span className="rounded-full bg-[#FAF6EE] px-2.5 py-1 text-[11px] font-medium text-[#5E6B63]">Whole Spices</span>
            </div>
            <div className="mt-auto pt-5 flex items-center justify-between border-t border-[#EFE9DA]">
                <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#8A9189]">Free Delivery</p>
                    <p className="text-[14px] font-bold text-[#17392C]">Over Rs {FREE_DELIVERY_FROM}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#17392C] px-4 py-2.5 text-[12px] font-bold text-white transition group-hover:bg-[#0F2A20]">
                    Shop Store <Icon name="arrowRight" size={14} className="transition group-hover:translate-x-0.5" />
                </span>
            </div>
        </div>
    </Link>
)

const Grocery = () => {
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCity, setSelectedCity] = useState('All Cities & Areas')

    const { data: stores = [], isLoading, isError, refetch } = useQuery({
        queryKey: ['grocery', 'stores'],
        queryFn: async () => (await api.get('/grocery/stores')).data.stores
    })

    const filteredStores = useMemo(() => {
        return stores.filter(store => {
            const matchesSearch = store.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  store.city.toLowerCase().includes(searchTerm.toLowerCase())
            const matchesCity = selectedCity === 'All Cities & Areas' || store.city === selectedCity
            return matchesSearch && matchesCity
        })
    }, [stores, searchTerm, selectedCity])

    return (
        <div className="min-h-screen bg-[#FAF6EE] pb-20">
            <GreenHero
                pill="Chef Haazir kiryana"
                title={<>Groceries that arrive <Accent>with your chef.</Accent></>}
                text="Our own store in your city packs your order once the chef accepts the booking, and delivers it to the chef’s home before your slot. The chef brings everything to your kitchen."
                stats={[[isLoading ? null : stores.length, 'City stores open'], [`Rs ${FREE_DELIVERY_FROM}`, 'Free delivery from'], ['1', 'Approved store per city']]}
                checks={[['lock', 'Prices locked at booking'], ['truck', 'Delivered before your slot'], ['wallet', 'Pay the chef in cash']]}
                photo={{ src: images.groceryShelves, alt: 'Shelves of fresh vegetables in a grocery store', tag: 'Fresh every morning', badge: ['truck', 'Packed once your chef accepts'], time: 'Before your slot', caption: ['Everything your chef needs, from chakki atta to desi ghee.', ''] }}
            >
                <div className="mx-auto max-w-5xl rounded-3xl bg-white p-3 shadow-lift">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center">
                        <div className="flex flex-1 items-center gap-3 rounded-2xl bg-[#FAF6EE] px-4 py-3">
                            <Icon name="search" size={18} className="text-[#8A9189]" />
                            <input 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-transparent text-[13px] text-[#17392C] placeholder:text-[#8A9189] outline-none" 
                                placeholder="Search stores, desi ghee, basmati..." 
                            />
                        </div>
                        
                        <div className="flex flex-1 items-center gap-2 rounded-2xl bg-[#FAF6EE] px-4 py-3">
                            <Icon name="pin" size={18} className="text-[#8A9189]" />
                            <select 
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                                className="w-full bg-transparent text-[13px] font-medium text-[#17392C] outline-none cursor-pointer"
                            >
                                <option>All Cities &amp; Areas</option>
                                {cities.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </GreenHero>

            {/* Removed the white background container wrapper */}
            <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    
                    <aside className="flex flex-col gap-6 lg:col-span-4">
                        <div className="flex flex-col gap-6 rounded-3xl bg-[#F8F5F0] p-6 shadow-sm border border-[#E9E3D3]/60">
                            <div className="flex items-center justify-between border-b border-[#E9E3D3] pb-4">
                                <div className="flex items-center gap-2">
                                    <Icon name="filter" size={20} className="text-[#17392C]" />
                                    <h2 className="text-lg font-bold text-[#17392C]">Refine Stores</h2>
                                </div>
                                <button 
                                    onClick={() => { setSelectedCity('All Cities & Areas'); setSearchTerm(''); }}
                                    className="text-xs font-semibold text-[#8A9189] underline hover:text-[#17392C]"
                                >
                                    Reset All
                                </button>
                            </div>

                            <div>
                                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-[#17392C]">Cities &amp; Neighborhoods</label>
                                <div className="space-y-3">
                                    {cities.map((c) => {
                                        const count = stores.filter(s => s.city === c).length
                                        if (count === 0) return null
                                        return (
                                            <label key={c} className="group flex cursor-pointer items-center gap-3">
                                                <input 
                                                    type="checkbox" 
                                                    checked={selectedCity === c}
                                                    onChange={() => setSelectedCity(selectedCity === c ? 'All Cities & Areas' : c)}
                                                    className="h-4 w-4 rounded border-[#E9E3D3] text-[#17392C] focus:ring-[#17392C]" 
                                                />
                                                <span className="text-sm text-[#5E6B63] transition group-hover:text-[#17392C]">{c}</span>
                                                <span className="ml-auto text-xs font-medium text-[#8A9189]">{count} store{count !== 1 ? 's' : ''}</span>
                                            </label>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="border-t border-[#E9E3D3] pt-4">
                                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-[#17392C]">Delivery Rules</label>
                                <div className="space-y-2 text-[11.5px] text-[#5E6B63]">
                                    <div className="flex items-center gap-2">
                                        <Icon name="truck" size={14} className="text-[#17392C]" />
                                        <span>Free delivery over <strong>Rs {FREE_DELIVERY_FROM}</strong></span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Icon name="wallet" size={14} className="text-[#17392C]" />
                                        <span>Otherwise a flat <strong>Rs {DELIVERY_FEE}</strong> fee</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Icon name="clock" size={14} className="text-[#17392C]" />
                                        <span>Delivered before your slot starts</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="relative overflow-hidden rounded-3xl bg-[#D3F0DE] p-6 shadow-sm border border-[#E9E3D3]/30">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-[#17392C] shadow-sm">
                                <Icon name="shield" size={24} />
                            </div>
                            <h3 className="mb-2 text-lg font-bold text-[#17392C]">Chef Haazir Purity Guarantee</h3>
                            <p className="mb-4 text-xs leading-relaxed text-[#17392C]/80">
                                Every grocery hub is lab-screened for zero synthetic dyes and temperature-controlled storage.
                            </p>
                            <div className="space-y-2 text-xs font-semibold text-[#17392C]">
                                <div className="flex items-center gap-2"><Icon name="checkCircle" size={14} className="text-[#17392C]"/> Fresh chakki atta milled every 48 hrs</div>
                                <div className="flex items-center gap-2"><Icon name="checkCircle" size={14} className="text-[#17392C]"/> Delivered to the chef before your slot starts</div>
                                <div className="flex items-center gap-2"><Icon name="checkCircle" size={14} className="text-[#17392C]"/> Instant replacement if quality falls short</div>
                            </div>
                        </div>
                    </aside>

                    <section className="flex flex-col gap-6 lg:col-span-8">
                        <div className="flex flex-col justify-between gap-4 pb-2 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-2xl font-bold text-[#17392C]">Showing {filteredStores.length} verified grocery stores</h2>
                                <p className="mt-0.5 text-xs text-[#8A9189]">Live mandi rates • Dispatch straight to your kitchen or chef</p>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {[0, 1, 2, 3].map((i) => <div key={i} className="h-[450px] animate-pulse rounded-3xl bg-[#F5F0E4]" />)}
                            </div>
                        ) : isError ? (
                            <div className="rounded-3xl border border-[#E9E3D3] bg-white p-10 text-center">
                                <p className="font-serif text-2xl font-semibold text-[#17392C]">Couldn’t load the stores</p>
                                <button onClick={() => refetch()} className="mt-5 rounded-full bg-[#17392C] px-6 py-2.5 text-sm font-semibold text-white">Try again</button>
                            </div>
                        ) : filteredStores.length === 0 ? (
                            <div className="rounded-3xl border border-dashed border-[#E9E3D3] bg-white/50 p-10 text-center">
                                <p className="font-serif text-2xl font-semibold text-[#17392C]">No stores match your search</p>
                                <p className="mt-2 text-sm text-[#5E6B63]">Try changing the city or search term.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {filteredStores.map((store) => (
                                    <StoreCard key={store._id} store={store} />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    )
}

export default Grocery