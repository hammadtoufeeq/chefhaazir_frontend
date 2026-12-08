import { useState } from 'react'
import Icon from './Icon'

// Read-only stars, e.g. <Stars value={4.6} />
export const Stars = ({ value = 0, size = 14, className = '' }) => (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
            <Icon key={n} name="star" size={size} strokeWidth={1.6} fill={value >= n - 0.25 ? 'currentColor' : 'none'} className={value >= n - 0.25 ? 'text-[#E0A32E]' : 'text-[#D9D2BF]'} />
        ))}
    </span>
)

// "★ 4.6 (12)" or "New" when there are no reviews yet
export const RatingBadge = ({ average = 0, count = 0, className = '', newLabel = 'New' }) => (
    count > 0 ? (
        <span className={`inline-flex items-center gap-1 rounded-full bg-[#FFF4DC] px-2 py-0.5 text-[11px] font-bold text-[#8A5A00] ${className}`} title={`${average.toFixed(1)} from ${count} ${count === 1 ? 'review' : 'reviews'}`}>
            <Icon name="star" size={12} fill="currentColor" className="text-[#E0A32E]" /> {average.toFixed(1)} <span className="font-medium text-[#8A5A00]/70">({count})</span>
        </span>
    ) : (
        <span className={`inline-flex items-center rounded-full bg-[#F5F0E4] px-2 py-0.5 text-[10.5px] font-semibold text-[#5E6B63] ${className}`}>{newLabel}</span>
    )
)

const words = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

// Clickable 1–5 stars
export const StarInput = ({ value, onChange }) => {
    const [hover, setHover] = useState(0)
    const shown = hover || value
    return (
        <div className="flex items-center gap-3">
            <div role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
                        onClick={() => onChange(n)} onMouseEnter={() => setHover(n)}
                        className="rounded-md p-0.5 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A32E]">
                        <Icon name="star" size={32} strokeWidth={1.5} fill={shown >= n ? 'currentColor' : 'none'} className={shown >= n ? 'text-[#E0A32E]' : 'text-[#D9D2BF]'} />
                    </button>
                ))}
            </div>
            <span className="text-[13px] font-semibold text-ink/70">{words[shown]}</span>
        </div>
    )
}
