import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api, { errorMessage } from '../lib/api'
import toast from '../lib/toast'
import Avatar from './Avatar'
import Icon from './Icon'

const MAX_BYTES = 2 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Lets a customer or chef upload, change or remove their profile photo (POST/DELETE /auth/me/photo)
const PhotoUploader = ({ user, hint, refreshKeys = [] }) => {
    const queryClient = useQueryClient()
    const inputRef = useRef(null)
    const [busy, setBusy] = useState(false)
    const [preview, setPreview] = useState(null)

    const done = (avatar, message) => {
        queryClient.setQueryData(['me'], (old) => old ? { ...old, avatar } : old)
        refreshKeys.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }))
        toast.success(message)
    }

    const choose = async (event) => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        if (!TYPES.includes(file.type)) { toast.error('Please choose a JPG, PNG or WebP photo.'); return }
        if (file.size > MAX_BYTES) { toast.error('Photo must be 2 MB or smaller.'); return }

        const localUrl = URL.createObjectURL(file)
        setPreview(localUrl)
        setBusy(true)
        try {
            const form = new FormData()
            form.append('photo', file)
            const { data } = await api.post('/auth/me/photo', form)
            done(data.avatar, 'Your photo has been updated.')
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setBusy(false)
            setPreview(null)
            URL.revokeObjectURL(localUrl)
        }
    }

    const remove = async () => {
        setBusy(true)
        try {
            await api.delete('/auth/me/photo')
            done(null, 'Your photo has been removed.')
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
                <Avatar src={preview || user.avatar} name={user.name} className="h-20 w-20 text-[22px]" />
                {busy && <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40"><span className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" /></span>}
            </div>
            <div className="min-w-0">
                <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg bg-[#17392C] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#17392C]/90 disabled:opacity-50">
                        <Icon name="upload" size={14} /> {user.avatar ? 'Change photo' : 'Upload photo'}
                    </button>
                    {user.avatar && (
                        <button type="button" disabled={busy} onClick={remove} className="rounded-lg border border-[#E9E3D3] px-4 py-2 text-[12px] font-bold text-[#5E6B63] transition hover:border-rust hover:text-rust disabled:opacity-50">
                            Remove
                        </button>
                    )}
                </div>
                <p className="mt-2 max-w-sm text-[11px] leading-relaxed text-[#5E6B63]">{hint || 'A clear photo of your face. JPG, PNG or WebP, up to 2 MB.'}</p>
                <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} className="hidden" />
            </div>
        </div>
    )
}

export default PhotoUploader
