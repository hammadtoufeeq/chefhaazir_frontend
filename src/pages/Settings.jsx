import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCity } from '../context/CityContext'
import api, { errorMessage } from '../lib/api'
import Icon from '../components/Icon'
import PhotoUploader from '../components/PhotoUploader'
import cities from '../constants/cities'
import toast from '../lib/toast'

export default function Settings() {
    const { user, isLoading: authLoading } = useAuth()
    const { city: savedCity, setCity } = useCity()
    const queryClient = useQueryClient()
    
    const [loading, setLoading] = useState(false)
    const [passwordLoading, setPasswordLoading] = useState(false)
    
    const [profile, setProfile] = useState({ name: '', phone: '', city: '', address: '' })
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
    
    // NEW: Track specific errors for the password form
    const [passwordError, setPasswordError] = useState('')

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    })

    useEffect(() => {
        if (user) {
            setProfile({
                name: user.name || '',
                phone: user.phone || '',
                city: user.city || savedCity || '',
                address: user.address || ''
            })
        }
    }, [user, savedCity])

    const handleProfileUpdate = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.patch('/auth/me', profile)
            queryClient.invalidateQueries({ queryKey: ['me'] })
            if (profile.city !== savedCity) setCity(profile.city)
            toast.success('Profile updated successfully')
        } catch (err) {
            toast.error(errorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    // UPDATED: Password update with inline validation
    const handlePasswordUpdate = async (e) => {
        e.preventDefault()
        setPasswordError('')

        // 1. Frontend check: prevent same old/new password
        if (passwords.currentPassword === passwords.newPassword) {
            setPasswordError('New password must be different from the current password.')
            return
        }

        // 2. Frontend check: new and confirm must match
        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordError('Passwords do not match.')
            return
        }

        setPasswordLoading(true)
        try {
            await api.patch('/auth/me/password', passwords)
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
            toast.success('Password updated successfully')
        } catch (err) {
            // 3. Backend check: show specific message if current password is wrong
            if (err.response?.status === 401) {
                setPasswordError('The current password you entered is incorrect.')
            } else {
                setPasswordError(errorMessage(err))
            }
        } finally {
            setPasswordLoading(false)
        }
    }

    const togglePassword = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }))
    }

    if (authLoading) return <div className="min-h-screen bg-[#FAF6EE] p-8"><div className="mx-auto max-w-3xl h-64 animate-pulse rounded-2xl bg-stone-200" /></div>
    if (!user) return <Navigate to="/login?next=%2Fsettings" replace />

    return (
        <div className="min-h-screen bg-[#FAF6EE] py-12 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
                <div className="mb-8">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] text-muted">
                        <Link to="/" className="hover:text-rust">Home</Link><span>›</span>
                        <span className="font-semibold text-ink">Settings</span>
                    </nav>
                    <h1 className="mt-4 font-serif text-[32px] font-semibold text-[#17392C]">Account Settings</h1>
                    <p className="mt-1 text-[14px] text-[#5E6B63]">Manage your profile details and password.</p>
                </div>

                <div className="space-y-6">
                    {(user.role === 'user' || user.role === 'chef') && (
                        <div className="rounded-2xl border border-[#E9E3D3] bg-white p-6 shadow-sm sm:p-8">
                            <h2 className="font-serif text-[20px] font-semibold text-[#17392C]">Profile Photo</h2>
                            <p className="mb-5 mt-1 text-[12px] text-[#5E6B63]">{user.role === 'chef' ? 'Customers see this on your chef card and profile page.' : 'Chefs see this on your booking requests.'}</p>
                            <PhotoUploader user={user} refreshKeys={user.role === 'chef' ? [['chefs'], ['chef']] : []} />
                        </div>
                    )}

                    {/* Profile Details Card */}
                    <div className="rounded-2xl border border-[#E9E3D3] bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D3F0DE] text-[#17392C]">
                                <Icon name="user" size={20} />
                            </div>
                            <div>
                                <h2 className="font-serif text-[20px] font-semibold text-[#17392C]">Profile Details</h2>
                                <p className="text-[12px] text-[#5E6B63]">Update your personal information.</p>
                            </div>
                        </div>

                        <form onSubmit={handleProfileUpdate} className="grid gap-4 sm:grid-cols-2">
                            <label className="text-[12px] font-bold text-[#17392C] sm:col-span-2">
                                Full Name
                                <input required type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="mt-1.5 block w-full rounded-lg border border-[#E9E3D3] px-3 py-2.5 text-[13px] font-normal outline-none focus:border-[#17392C]" />
                            </label>
                            
                            <label className="text-[12px] font-bold text-[#17392C]">
                                Phone Number
                                <input required type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="mt-1.5 block w-full rounded-lg border border-[#E9E3D3] px-3 py-2.5 text-[13px] font-normal outline-none focus:border-[#17392C]" />
                            </label>

                            <label className="text-[12px] font-bold text-[#17392C]">
                                City
                                <select required value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="mt-1.5 block w-full rounded-lg border border-[#E9E3D3] bg-white px-3 py-2.5 text-[13px] font-normal outline-none focus:border-[#17392C]">
                                    <option value="">Select a city</option>
                                    {cities.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </label>

                            <label className="text-[12px] font-bold text-[#17392C] sm:col-span-2">
                                Full Address
                                <textarea required rows={2} value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="mt-1.5 block w-full resize-y rounded-lg border border-[#E9E3D3] px-3 py-2.5 text-[13px] font-normal outline-none focus:border-[#17392C]" />
                            </label>

                            <div className="mt-2 flex justify-end sm:col-span-2">
                                <button type="submit" disabled={loading} className="rounded-lg bg-[#17392C] px-5 py-2.5 text-[12px] font-bold text-white transition hover:bg-[#17392C]/90 disabled:opacity-50">
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Password Reset Card */}
                    <div className="rounded-2xl border border-[#E9E3D3] bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2C08F]/50 text-[#A3410F]">
                                <Icon name="lock" size={20} />
                            </div>
                            <div>
                                <h2 className="font-serif text-[20px] font-semibold text-[#17392C]">Change Password</h2>
                                <p className="text-[12px] text-[#5E6B63]">Ensure your account is using a long, random password to stay secure.</p>
                            </div>
                        </div>

                        {/* NEW: Inline error message area */}
                        {passwordError && (
                            <div className="mb-4 rounded-lg bg-rust-soft border border-rust/20 p-3 text-[12px] font-medium text-rust flex items-center gap-2">
                                <Icon name="xCircle" size={16} />
                                {passwordError}
                            </div>
                        )}

                        <form onSubmit={handlePasswordUpdate} className="grid gap-4 sm:grid-cols-2">
                            <label className="text-[12px] font-bold text-[#17392C] sm:col-span-2">
                                Current Password
                                <div className="relative mt-1.5">
                                    <input 
                                        required 
                                        type={showPasswords.current ? 'text' : 'password'} 
                                        value={passwords.currentPassword} 
                                        onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} 
                                        className="block w-full rounded-lg border border-[#E9E3D3] px-3 py-2.5 pr-10 text-[13px] font-normal outline-none focus:border-[#17392C]" 
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => togglePassword('current')}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-[#17392C]"
                                    >
                                        <Icon name={showPasswords.current ? 'eyeOff' : 'eye'} size={16} />
                                    </button>
                                </div>
                            </label>

                            <label className="text-[12px] font-bold text-[#17392C]">
                                New Password
                                <div className="relative mt-1.5">
                                    <input 
                                        required 
                                        type={showPasswords.new ? 'text' : 'password'} 
                                        value={passwords.newPassword} 
                                        onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} 
                                        className="block w-full rounded-lg border border-[#E9E3D3] px-3 py-2.5 pr-10 text-[13px] font-normal outline-none focus:border-[#17392C]" 
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => togglePassword('new')}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-[#17392C]"
                                    >
                                        <Icon name={showPasswords.new ? 'eyeOff' : 'eye'} size={16} />
                                    </button>
                                </div>
                            </label>

                            <label className="text-[12px] font-bold text-[#17392C]">
                                Confirm New Password
                                <div className="relative mt-1.5">
                                    <input 
                                        required 
                                        type={showPasswords.confirm ? 'text' : 'password'} 
                                        value={passwords.confirmPassword} 
                                        onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} 
                                        className="block w-full rounded-lg border border-[#E9E3D3] px-3 py-2.5 pr-10 text-[13px] font-normal outline-none focus:border-[#17392C]" 
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => togglePassword('confirm')}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-[#17392C]"
                                    >
                                        <Icon name={showPasswords.confirm ? 'eyeOff' : 'eye'} size={16} />
                                    </button>
                                </div>
                            </label>

                            <div className="mt-2 flex justify-end sm:col-span-2">
                                <button type="submit" disabled={passwordLoading} className="rounded-lg bg-[#A3410F] px-5 py-2.5 text-[12px] font-bold text-white transition hover:bg-[#A3410F]/90 disabled:opacity-50">
                                    {passwordLoading ? 'Updating...' : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}