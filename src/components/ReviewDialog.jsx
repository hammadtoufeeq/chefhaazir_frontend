import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api, { errorMessage } from '../lib/api'
import toast from '../lib/toast'
import Icon from './Icon'
import { StarInput } from './Stars'

// Review a completed booking.
//   booking      -> the booking being reviewed
//   about        -> who is being rated (shown in the title)
//   audience     -> 'chef' (customer rates chef, shown publicly) or 'customer' (chef rates customer, chefs only)
//   refreshKeys  -> React Query keys to refresh after saving
const ReviewDialog = ({ booking, about, audience = 'chef', refreshKeys = [], onClose }) => {
    const queryClient = useQueryClient()
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')

    useEffect(() => {
        const esc = (e) => e.key === 'Escape' && onClose()
        document.addEventListener('keydown', esc)
        return () => document.removeEventListener('keydown', esc)
    }, [onClose])

    const save = useMutation({
        mutationFn: async () => (await api.post('/reviews', { bookingId: booking._id, rating, comment: comment.trim() || undefined })).data,
        onSuccess: (data) => {
            toast.success(data.message || 'Thank you for your review', 'Review saved')
            refreshKeys.forEach((key) => queryClient.invalidateQueries({ queryKey: key }))
            onClose()
        },
        onError: (error) => toast.error(errorMessage(error))
    })

    return (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && !save.isPending && onClose()}>
            <form role="dialog" aria-modal="true" aria-labelledby="review-title" onSubmit={(e) => { e.preventDefault(); if (rating) save.mutate() }}
                className="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-lift sm:rounded-2xl">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-rust">{audience === 'chef' ? 'Rate your chef' : 'Rate your customer'}</p>
                        <h2 id="review-title" className="mt-1 font-serif text-[24px] leading-tight">How was {about}?</h2>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-muted hover:bg-stone-100"><Icon name="close" size={16} /></button>
                </div>
                <div className="mt-5"><StarInput value={rating} onChange={setRating} /></div>
                <label className="mt-5 block text-[12px] font-bold text-ink/80">
                    {audience === 'chef' ? 'Tell other customers about the food and the visit (optional)' : 'A note for other chefs (optional)'}
                    <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} rows={4}
                        placeholder={audience === 'chef' ? 'Taste, punctuality, cleanliness…' : 'Was the kitchen ready, were they on time, were they polite…'}
                        className="mt-1.5 w-full resize-none rounded-lg border border-line bg-cream/50 px-3.5 py-3 text-[14px] font-normal outline-none focus:border-sage focus:bg-white focus:ring-2 focus:ring-sage/20" />
                    <span className="mt-1 block text-right text-[11px] font-normal text-muted">{comment.length}/500</span>
                </label>
                <p className="flex items-start gap-2 rounded-lg bg-stone-50 px-3 py-2.5 text-[11.5px] text-muted">
                    <Icon name={audience === 'chef' ? 'users' : 'lock'} size={14} className="mt-0.5 shrink-0" />
                    {audience === 'chef' ? 'Your rating and comment appear on the chef’s profile with your first name.' : 'Only chefs can see customer ratings. The customer will not see it.'}
                </p>
                <div className="mt-5 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="rounded-lg border border-line px-4 py-2.5 text-[13px] font-semibold">Later</button>
                    <button disabled={!rating || save.isPending} className="flex items-center gap-2 rounded-lg bg-sage-dark px-5 py-2.5 text-[13px] font-bold text-white hover:bg-sage disabled:opacity-45">
                        {save.isPending ? 'Saving…' : 'Submit review'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default ReviewDialog
