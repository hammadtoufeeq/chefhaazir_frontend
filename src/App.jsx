import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import ComingSoon from './pages/ComingSoon'

// Pages load on demand, so the first visit downloads only what it shows
const Chefs = lazy(() => import('./pages/Chefs'))
const ChefProfile = lazy(() => import('./pages/ChefProfile'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Grocery = lazy(() => import('./pages/Grocery'))
const GroceryStore = lazy(() => import('./pages/GroceryStore'))
const Signup = lazy(() => import('./pages/Signup'))
const Login = lazy(() => import('./pages/Login'))
const MyBookings = lazy(() => import('./pages/MyBookings'))
const BookingDetailsPage = lazy(() => import('./pages/BookingDetailsPage'))
const BookingRequest = lazy(() => import('./pages/BookingRequest'))
const ChefDashboard = lazy(() => import('./pages/ChefDashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const GroceryOwnerDashboard = lazy(() => import('./pages/GroceryOwnerDashboard'))
const Settings = lazy(() => import('./pages/Settings'))
import { useAuth } from './context/AuthContext'

const PageLoading = () => (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading">
        <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-sage border-t-transparent" />
    </div>
)

const Page = ({ children }) => (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        {children}
    </motion.main>
)

const App = () => {
    const location = useLocation()
    const { user, isLoading } = useAuth()

    useEffect(() => {
        if (location.hash) {
            const t = setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }), 350)
            return () => clearTimeout(t)
        }
        window.scrollTo(0, 0)
    }, [location.pathname, location.hash])

    // Role guards — settings is exempt so all logged-in users can reach it
    const isSettings = location.pathname === '/settings'
    if (!isLoading && !isSettings && user?.role === 'chef' && !location.pathname.startsWith('/chef')) return <Navigate to="/chef" replace />
    if (!isLoading && !isSettings && user?.role === 'grocery_owner' && !location.pathname.startsWith('/store')) return <Navigate to="/store" replace />

    if (location.pathname === '/chef' || location.pathname.startsWith('/chef/')) return <Suspense fallback={<PageLoading />}><ChefDashboard /></Suspense>
    if (location.pathname === '/admin') return <Suspense fallback={<PageLoading />}><AdminDashboard /></Suspense>
    if (location.pathname === '/store' || location.pathname.startsWith('/store/')) return <Suspense fallback={<PageLoading />}><GroceryOwnerDashboard /></Suspense>

    // Settings uses its own quiet layout (no customer Navbar/Footer) so dashboards don't inherit them
    if (location.pathname === '/settings') return <div className="overflow-x-clip"><Suspense fallback={<PageLoading />}><Settings /></Suspense></div>

    if (location.pathname === '/signup') return <div className="overflow-x-clip"><Suspense fallback={<PageLoading />}><Signup /></Suspense></div>
    if (location.pathname === '/login') return <div className="overflow-x-clip"><Suspense fallback={<PageLoading />}><Login /></Suspense></div>

    return (
        <div className="flex min-h-screen flex-col overflow-x-clip">
            <Navbar />
            <div className="flex-1">
                <Suspense fallback={<PageLoading />}>
                <AnimatePresence mode="wait">
                    <Routes location={location} key={location.pathname}>
                        <Route path="/" element={<Page><Home /></Page>} />
                        <Route path="/chefs" element={<Page><Chefs /></Page>} />
                        <Route path="/chefs/:id" element={<Page><ChefProfile /></Page>} />
                        <Route path="/my-bookings" element={<Page><MyBookings /></Page>} />
                        <Route path="/my-bookings/:bookingId" element={<Page><BookingDetailsPage /></Page>} />
                        <Route path="/book/:chefId" element={<Page><BookingRequest /></Page>} />
                        <Route path="/about" element={<Page><About /></Page>} />
                        <Route path="/contact" element={<Page><Contact /></Page>} />
                        <Route path="/grocery" element={<Page><Grocery /></Page>} />
                        <Route path="/grocery/:city" element={<Page><GroceryStore /></Page>} />
                        <Route path="*" element={<Page><ComingSoon title="Page not found" /></Page>} />
                    </Routes>
                </AnimatePresence>
                </Suspense>
            </div>
            <Footer />
        </div>
    )
}

export default App