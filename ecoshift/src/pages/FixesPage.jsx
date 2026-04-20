import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data'
import AuthGate from '../components/AuthGate'
import { commitFixDB, addPoints } from '../lib/db'

const EFFORT_STYLE = {
    low:    'tag-low',
    medium: 'tag-medium',
    high:   'tag-high',
}

export default function FixesPage() {
    const { state, dispatch } = useApp()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('all')
    const [showAuthGate, setShowAuthGate] = useState(false)
    const [authGateMsg, setAuthGateMsg] = useState('')

    const { user } = state
    const completedCats = CATEGORIES.filter(c => state.completedCats.includes(c.id))

    if (completedCats.length === 0) {
        return (
            <div className="min-h-screen bg-stone-50">
                <div className="max-w-5xl mx-auto px-8 py-8">
                    <div className="text-center py-24">
                        <p className="text-5xl mb-4">🌱</p>
                        <p className="font-display text-2xl text-stone-700 mb-3">No results yet</p>
                        <p className="text-stone-400 text-sm mb-8 max-w-xs mx-auto leading-relaxed">
                            Complete at least one category in the audit to see your personalised fixes.
                        </p>
                        <button className="btn-primary px-8 py-3" onClick={() => navigate('/categories')}>
                            Start the audit
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const tabs = [
        { id: 'all', label: 'All fixes' },
        ...completedCats.map(c => ({ id: c.id, label: c.name.split(' ')[0] })),
    ]

    const visibleCats = activeTab === 'all'
        ? completedCats
        : completedCats.filter(c => c.id === activeTab)

    const sortedCats = [...visibleCats].sort(
        (a, b) => (state.scores[b.id] || 0) - (state.scores[a.id] || 0)
    )

    const isCommitted = (catId, idx) =>
        state.committed.some(c => c.catId === catId && c.idx === idx)

    async function commitFix(cat, idx) {
        if (!user) {
            setAuthGateMsg('Sign in to commit to fixes and track your progress towards a lower carbon footprint.')
            setShowAuthGate(true)
            return
        }

        const fix = cat.fixes[idx]
        const change = {
            catId: cat.id, idx,
            title: fix.title, icon: fix.icon,
            saving: fix.saving, effort: fix.effort,
            cat: cat.name,
        }

        const ok = await commitFixDB(user.id, change)
        if (ok) {
            dispatch({ type: 'ADD_COMMITTED', change })
            await addPoints(user.id, 50)
            dispatch({ type: 'ADD_POINTS', amount: 50 })
        }
    }

    function handleTrackClick() {
        if (!user) {
            setAuthGateMsg('Sign in to track your committed changes, check in daily, and earn rewards.')
            setShowAuthGate(true)
            return
        }
        navigate('/track')
    }

    const totalSavingIfAll = completedCats.reduce(
        (sum, cat) => sum + cat.fixes.reduce((s, f) => s + f.saving, 0), 0
    )
    const totalCommitted = state.committed.reduce((s, c) => s + c.saving, 0)

    return (
        <div className="min-h-screen bg-stone-50">
            <div className="max-w-5xl mx-auto px-8 py-8">

                {/* ── Header + top action buttons ─────────────── */}
                <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
                    <h1 className="font-display text-3xl text-stone-900">My fixes</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={() => navigate('/')}
                            className="btn-ghost text-sm px-4 py-2"
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={handleTrackClick}
                            className="btn-primary text-sm px-4 py-2 w-auto"
                        >
                            Track my progress
                        </button>
                    </div>
                </div>

                <p className="text-stone-500 text-sm mb-8">
                    Committing to every fix could save up to{' '}
                    <strong className="text-forest-700">
                        {totalSavingIfAll.toLocaleString()} kg CO&#x2082;/yr
                    </strong>.
                    {totalCommitted > 0 && (
                        <> You have committed to <strong className="text-forest-700">{totalCommitted} kg/yr</strong> so far.</>
                    )}
                    {!user && (
                        <span className="ml-2 text-xs bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded-full">
              Sign in to commit to fixes
            </span>
                    )}
                </p>

                {/* ── Category summary cards ───────────────────── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {completedCats.map(cat => (
                        <div
                            key={cat.id}
                            className="rounded-2xl p-4 border cursor-pointer transition-all hover:scale-[1.02]"
                            style={{ background: cat.color.bg, borderColor: cat.color.border }}
                            onClick={() => setActiveTab(cat.id)}
                        >
                            <div className="text-2xl mb-2">{cat.icon}</div>
                            <p className="text-xs font-semibold mb-1" style={{ color: cat.color.text }}>
                                {cat.name}
                            </p>
                            <p className="text-lg font-bold" style={{ color: cat.color.badge }}>
                                {Math.round((state.scores[cat.id] || 0) / 100) * 100}
                                <span className="text-xs font-normal ml-1" style={{ color: cat.color.text }}>
                  kg/yr
                </span>
                            </p>
                        </div>
                    ))}
                </div>

                {/* ── Filter tabs ──────────────────────────────── */}
                {tabs.length > 2 && (
                    <div className="flex gap-2 mb-6 flex-wrap">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`text-sm font-medium px-4 py-2 rounded-xl border transition-all ${
                                    activeTab === tab.id
                                        ? 'bg-forest-600 text-white border-forest-600'
                                        : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                )}

                {/* ── Fix cards ────────────────────────────────── */}
                {activeTab === 'all' ? (
                    // All fixes — grouped by category, 2 col grid per group
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8">
                        {sortedCats.map(cat => (
                            <div key={cat.id}>
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="text-xl">{cat.icon}</span>
                                    <p className="font-semibold text-stone-800">{cat.name}</p>
                                    <span
                                        className="text-xs px-2 py-0.5 rounded-full ml-auto font-medium"
                                        style={{ background: cat.color.bg, color: cat.color.text, border: `1px solid ${cat.color.border}` }}
                                    >
                    ~{Math.round((state.scores[cat.id] || 0) / 100) * 100} kg CO&#x2082;/yr
                  </span>
                                </div>
                                <div className="flex flex-col gap-3">
                                    {cat.fixes.map((fix, i) => (
                                        <FixCard
                                            key={i}
                                            fix={fix}
                                            committed={isCommitted(cat.id, i)}
                                            onCommit={() => commitFix(cat, i)}
                                            user={user}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    // Single category — all fixes in a 2-column grid
                    <div className="pb-8">
                        {sortedCats.map(cat => (
                            <div key={cat.id}>
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="text-xl">{cat.icon}</span>
                                    <p className="font-semibold text-stone-800">{cat.name}</p>
                                    <span
                                        className="text-xs px-2 py-0.5 rounded-full ml-auto font-medium"
                                        style={{ background: cat.color.bg, color: cat.color.text, border: `1px solid ${cat.color.border}` }}
                                    >
                    ~{Math.round((state.scores[cat.id] || 0) / 100) * 100} kg CO&#x2082;/yr
                  </span>
                                </div>
                                {/* Two-column grid for single category view */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                    {cat.fixes.map((fix, i) => (
                                        <FixCard
                                            key={i}
                                            fix={fix}
                                            committed={isCommitted(cat.id, i)}
                                            onCommit={() => commitFix(cat, i)}
                                            user={user}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>

            {/* Auth gate modal */}
            {showAuthGate && (
                <AuthGate
                    message={authGateMsg}
                    onClose={() => setShowAuthGate(false)}
                />
            )}
        </div>
    )
}

function FixCard({ fix, committed, onCommit, user }) {
    return (
        <div className={`card-pad transition-all ${committed ? 'ring-1 ring-forest-300 bg-forest-50' : ''}`}>
            <div className="flex items-start gap-3 mb-2">
                <span className="text-2xl flex-shrink-0">{fix.icon}</span>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-800 leading-snug">{fix.title}</p>
                </div>
                <span className="saving-pill flex-shrink-0">-{fix.saving} kg/yr</span>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed mb-3">{fix.desc}</p>
            <div className="flex items-center gap-2">
                <span className={EFFORT_STYLE[fix.effort]}>{fix.effort} effort</span>
                <button
                    onClick={() => !committed && onCommit()}
                    className={`ml-auto text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                        committed
                            ? 'bg-forest-600 text-white border-forest-600 cursor-default'
                            : !user
                                ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-pointer'
                                : 'border-forest-300 bg-white text-forest-700 hover:bg-forest-50 cursor-pointer'
                    }`}
                >
                    {committed ? 'Committed' : !user ? 'Sign in to commit' : 'Commit to this'}
                </button>
            </div>
        </div>
    )
}