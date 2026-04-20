import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATEGORIES, UK_AVERAGE_KG } from '../data'
import FootprintChart from '../components/FootprintChart'

const CAT_COLORS = {
    food: '#87cf87',
    transport: '#93c5fd',
    home: '#fcd34d',
    shopping: '#c4b5fd',
}

export default function HomePage() {
    const { state } = useApp()
    const navigate = useNavigate()
    const { totalKg, savedKg, scores, completedCats } = state
    const done = completedCats.length
    const hasAnyData = done > 0
    const allDone = done === CATEGORIES.length
    const maxScore = hasAnyData ? Math.max(...Object.values(scores), 1) : 1
    const pctOfAvg = totalKg > 0 ? Math.round((totalKg / UK_AVERAGE_KG) * 100) : null

    return (
        <div className="animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

                {/* ── LEFT column ───────────────────────────────── */}
                <div>
                    <div className="mb-8">
                        <h1 className="font-display text-4xl xl:text-5xl text-stone-900 mb-4 leading-tight">
                            {hasAnyData ? 'My carbon dashboard' : 'Know your carbon footprint'}
                        </h1>
                        <p className="text-stone-500 text-base leading-relaxed max-w-sm">
                            {hasAnyData
                                ? `${done} of ${CATEGORIES.length} categories completed. ${
                                    allDone
                                        ? 'Your full footprint is mapped below.'
                                        : 'Keep going to see your full picture.'
                                }`
                                : 'Answer a few questions across 4 habit areas. We will calculate your annual CO₂ footprint and show you exactly what to change first.'}
                                </p>
                                </div>

                            {/* Calculate CTA — always visible */}
                            <button
                                onClick={() => navigate('/categories')}
                                className="btn-primary px-8 py-3.5 text-base mb-4 w-full sm:w-auto"
                            >
                                {done === 0
                                    ? 'Calculate my carbon footprint →'
                                    : 'Recalculate / continue audit →'}
                            </button>

                            {/* Fixes CTA — only once any data exists */}
                            {hasAnyData && (
                                <div className="mt-2 mb-8">
                                    <button
                                        onClick={() => navigate('/fixes')}
                                        className="btn-ghost px-8 py-3 text-base w-full sm:w-auto"
                                    >
                                        See my recommended fixes →
                                    </button>
                                </div>
                            )}

                            {/* Category tiles */}
                            {hasAnyData && (
                                <div className="grid grid-cols-2 gap-3">
                                    {CATEGORIES.map(cat => {
                                        const isDone = completedCats.includes(cat.id)
                                        return (
                                            <div
                                                key={cat.id}
                                                className={`rounded-2xl p-4 border transition-all hover:scale-[1.02] active:scale-95 ${
                                                    isDone
                                                        ? 'border-forest-300 bg-forest-50'
                                                        : 'border-stone-200 bg-white hover:border-stone-300'
                                                }`}
                                            >
                                                <div className="text-2xl mb-2">{cat.icon}</div>
                                                <p className="text-sm font-semibold text-stone-800">{cat.name}</p>
                                                <p className={`text-xs mt-1 ${isDone ? 'text-forest-600' : 'text-stone-400'}`}>
                                                    {isDone
                                                        ? `~${Math.round((scores[cat.id] || 0) / 100) * 100} kg CO₂/yr`
                                                        : 'Not filled yet'}
                                                </p>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                    </div>

                    {/* ── RIGHT column ──────────────────────────────── */}
                    <div className="flex flex-col gap-5">

                        {!hasAnyData ? (
                            /* Empty state */
                            <div className="card-pad text-center py-16 border-dashed">
                                <p className="text-5xl mb-4">🌍</p>
                                <p className="font-display text-xl text-stone-600 mb-2">Your dashboard is empty</p>
                                <p className="text-stone-400 text-sm leading-relaxed max-w-xs mx-auto">
                                    Complete the carbon audit to see your footprint broken down by
                                    category, and get personalised fixes.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Metric cards */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="metric-card">
                                        <p className="label mb-1">
                                            {allDone ? 'Your footprint' : 'Partial footprint'}
                                        </p>
                                        <p className="text-3xl font-semibold text-stone-900">
                                            {(totalKg / 1000).toFixed(1)}
                                            <span className="text-sm font-normal text-stone-400"> t CO₂/yr</span>
                                        </p>
                                        {!allDone && (
                                            <p className="text-xs text-amber-500 mt-1">
                                                {CATEGORIES.length - done} categories remaining
                                            </p>
                                        )}
                                        {allDone && pctOfAvg !== null && (
                                            <p className={`text-xs mt-1 font-medium ${pctOfAvg < 100 ? 'text-forest-600' : 'text-amber-600'}`}>
                                                {pctOfAvg < 100
                                                    ? `${100 - pctOfAvg}% below UK avg`
                                                    : `${pctOfAvg - 100}% above UK avg`}
                                            </p>
                                        )}
                                    </div>

                                    <div className="metric-card">
                                        <p className="label mb-1">Changes committed</p>
                                        <p className="text-3xl font-semibold text-forest-700">
                                            {savedKg}
                                            <span className="text-sm font-normal text-stone-400"> kg/yr</span>
                                        </p>
                                        <p className="text-xs text-stone-400 mt-1">
                                            {state.committed.length} fix{state.committed.length !== 1 ? 'es' : ''} pledged
                                        </p>
                                    </div>
                                </div>

                                {/* Footprint breakdown bars */}
                                <div className="card-pad">
                                    <FootprintChart
                                        scores={scores}
                                        totalKg={totalKg}
                                        completedCats={completedCats}
                                    />
                                </div>
                            </>
                        )}
                    </div>

                </div>
            </div>
            )
            }