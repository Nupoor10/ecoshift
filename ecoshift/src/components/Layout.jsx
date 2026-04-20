import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { supabase } from '../lib/supabase'

const ALL_NAV = [
    { path: '/',        label: 'Home',    icon: HomeIcon,   requiresAuth: false },
    { path: '/food',    label: 'Food',    icon: FoodIcon,   requiresAuth: false },
    { path: '/fixes',   label: 'Fixes',   icon: FixesIcon,  requiresAuth: false },
    { path: '/map',     label: 'Near me', icon: MapIcon,    requiresAuth: false },
    { path: '/track',   label: 'Changes', icon: CheckIcon,  requiresAuth: true  },
    { path: '/rewards', label: 'Rewards', icon: StarIcon,   requiresAuth: true  },
]

export default function Layout() {
    const location = useLocation()
    const navigate = useNavigate()
    const { state } = useApp()
    const { user } = state

    // Show all nav items but dim auth-gated ones if not signed in
    const navItems = ALL_NAV.filter(item => !item.requiresAuth || user)

    async function handleSignOut() {
        await supabase.auth.signOut()
        navigate('/')
    }

    return (
        <div className="min-h-screen bg-stone-50 flex flex-col">

            {/* Top bar */}
            <header className="sticky top-0 z-10 bg-white border-b border-stone-200">
                <div className="max-w-6xl mx-auto px-8 py-3 flex items-center justify-between">
                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => navigate('/')}
                    >
                        <div className="w-8 h-8 rounded-lg bg-forest-600 flex items-center justify-center">
                            <span className="text-white text-sm font-bold font-display">E</span>
                        </div>
                        <span className="font-display text-xl text-stone-900">EcoShift</span>
                    </div>

                    {/* Desktop nav */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navItems.map(({ path, label, icon: Icon, requiresAuth }) => {
                            const active = location.pathname === path
                            const locked = requiresAuth && !user
                            return (
                                <button
                                    key={path}
                                    onClick={() => navigate(path)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all relative ${
                                        active
                                            ? 'bg-forest-50 text-forest-700'
                                            : locked
                                                ? 'text-stone-300 hover:text-stone-400 hover:bg-stone-50'
                                                : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'
                                    }`}
                                >
                                    <Icon active={active} />
                                    {label}
                                    {locked && (
                                        <span style={{ fontSize: '10px', marginLeft: '-2px' }}>🔒</span>
                                    )}
                                </button>
                            )
                        })}
                    </nav>

                    {/* Auth button + points */}
                    <div className="flex items-center gap-3">
                        {user ? (
                            <>
                <span className="bg-forest-50 border border-forest-200 text-forest-700 text-sm font-medium px-4 py-1.5 rounded-full">
                  {state.points} pts
                </span>
                                <button
                                    onClick={handleSignOut}
                                    className="btn-ghost px-5 py-2 text-sm w-auto"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => navigate('/auth')}
                                className="btn-primary px-5 py-2 text-sm w-auto"
                            >
                                Sign in
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Page content */}
            <main className="flex-1 max-w-6xl mx-auto w-full px-8 py-8">
                <Outlet />
            </main>

            {/* Bottom nav — mobile only */}
            <nav className="md:hidden sticky bottom-0 bg-white border-t border-stone-200 px-2 py-1 flex">
                {navItems.map(({ path, label, icon: Icon, requiresAuth }) => {
                    const active = location.pathname === path
                    const locked = requiresAuth && !user
                    return (
                        <button
                            key={path}
                            onClick={() => navigate(path)}
                            className={`nav-item flex-1 ${active ? 'active' : ''} ${locked ? 'opacity-40' : ''}`}
                        >
                            <Icon active={active} />
                            <span className="nav-item-label">{label}</span>
                        </button>
                    )
                })}
            </nav>

        </div>
    )
}

function HomeIcon({ active }) {
    return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path d="M3 8.5L10 3l7 5.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V8.5z"
                  stroke="currentColor" strokeWidth={active ? 1.8 : 1.4}
                  fill={active ? 'currentColor' : 'none'} fillOpacity={0.15} strokeLinejoin="round" />
        </svg>
    )
}
function CheckIcon({ active }) {
    return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <rect x="3" y="3" width="14" height="14" rx="3"
                  stroke="currentColor" strokeWidth={active ? 1.8 : 1.4}
                  fill={active ? 'currentColor' : 'none'} fillOpacity={0.15} />
            <path d="M6.5 10l2.5 2.5 4.5-5"
                  stroke={active ? 'white' : 'currentColor'}
                  strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}
function FoodIcon({ active }) {
    return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="7"
                    stroke="currentColor" strokeWidth={active ? 1.8 : 1.4}
                    fill={active ? 'currentColor' : 'none'} fillOpacity={0.15} />
            <path d="M7 10c0-1.5 1-2.5 3-2.5s3 1 3 2.5-1 2.5-3 2.5-3-1-3-2.5z"
                  stroke={active ? 'white' : 'currentColor'} strokeWidth="1.2" fill="none" />
        </svg>
    )
}
function FixesIcon({ active }) {
    return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path d="M4 10h12M4 6h8M4 14h6"
                  stroke="currentColor" strokeWidth={active ? 1.8 : 1.4}
                  strokeLinecap="round" />
        </svg>
    )
}
function MapIcon({ active }) {
    return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path d="M10 2C7.24 2 5 4.24 5 7c0 4.25 5 11 5 11s5-6.75 5-11c0-2.76-2.24-5-5-5z"
                  stroke="currentColor" strokeWidth={active ? 1.8 : 1.4}
                  fill={active ? 'currentColor' : 'none'} fillOpacity={0.15} />
            <circle cx="10" cy="7" r="1.8"
                    stroke={active ? 'white' : 'currentColor'} strokeWidth="1.2" fill="none" />
        </svg>
    )
}
function StarIcon({ active }) {
    return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path d="M10 2.5l2.06 4.17 4.6.67-3.33 3.25.79 4.58L10 12.77l-4.12 2.17.79-4.58L3.34 7.1l4.6-.67L10 2.5z"
                  stroke="currentColor" strokeWidth={active ? 1.8 : 1.4}
                  fill={active ? 'currentColor' : 'none'} fillOpacity={0.15} strokeLinejoin="round" />
        </svg>
    )
}