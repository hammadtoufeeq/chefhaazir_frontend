import { useState } from 'react'

export const initials = (name = '') => name.split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || '?'

// A person's uploaded photo, or their initials if they have none (or it fails to load)
const Avatar = ({ src, name, className = 'h-9 w-9 text-[12px]', tone = 'bg-[#F2C08F] text-[#17392C]' }) => {
    const [failed, setFailed] = useState(false)
    const showPhoto = src && !failed
    return (
        <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold ${showPhoto ? 'bg-sand' : tone} ${className}`}>
            {showPhoto
                ? <img src={src} alt={name ? `${name}'s photo` : 'Profile photo'} onError={() => setFailed(true)} className="h-full w-full object-cover" />
                : initials(name)}
        </span>
    )
}

export default Avatar
