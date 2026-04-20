import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data'

export default function CategoriesPage() {
    const { state } = useApp()
    const navigate = useNavigate()

    const firstIncomplete = CATEGORIES.find(c => !state.completedCats.includes(c.id))
    const allDone = state.completedCats.length === CATEGORIES.length

    return (
        <div className="min-h-screen bg-stone-50">
            <div className="max-w-2xl mx-auto px-8 py-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <button onClick={() => navigate('/')} className="btn-ghost text-sm px-3 py-1.5">
                    ← Back
                </button>
                <h1 className="font-display text-xl text-stone-900">Carbon audit</h1>
                <span className="ml-auto text-sm text-stone-400">
          {state.completedCats.length} / {CATEGORIES.length}
        </span>
            </div>

            {/* Overall progress bar */}
            <div className="h-2 bg-stone-200 rounded-full overflow-hidden mb-6">
                <div
                    className="h-full bg-forest-500 rounded-full progress-fill"
                    style={{ width: `${(state.completedCats.length / CATEGORIES.length) * 100}%` }}
                />
            </div>

            {/* Category steps */}
            <div className="flex flex-col gap-3 mb-8">
                {CATEGORIES.map((cat, i) => {
                    const isDone = state.completedCats.includes(cat.id)
                    const isNext = firstIncomplete?.id === cat.id
                    const isLocked = !isDone && !isNext
                    const score = state.scores[cat.id]

                    return (
                        <div
                            key={cat.id}
                            className={`card-pad flex items-center gap-4 transition-all duration-200 ${
                                isLocked ? 'opacity-40' : ''
                            } ${isNext ? 'ring-2 ring-forest-400 ring-offset-1' : ''}`}
                        >
                            {/* Step indicator */}
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                                isDone
                                    ? 'bg-forest-500 text-white'
                                    : isNext
                                        ? 'bg-white border-2 border-forest-400 text-forest-600'
                                        : 'bg-stone-100 text-stone-400'
                            }`}>
                                {isDone ? '✓' : i + 1}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-lg">{cat.icon}</span>
                                    <p className="text-sm font-semibold text-stone-800">{cat.name}</p>
                                    {isNext && (
                                        <span className="text-[10px] font-medium bg-forest-100 text-forest-700 px-2 py-0.5 rounded-full">
                      Up next
                    </span>
                                    )}
                                </div>
                                <p className="text-xs text-stone-400">
                                    {isDone
                                        ? `~${Math.round((score || 0) / 100) * 100} kg CO₂/yr`
                                        : `${cat.questions.length} questions · ~2 mins`}
                                </p>
                            </div>

                            {/* Action */}
                            {isDone ? (
                                <button
                                    onClick={() => navigate(`/audit/${cat.id}`)}
                                    className="text-xs text-stone-400 hover:text-stone-600 underline underline-offset-2 flex-shrink-0"
                                >
                                    Redo
                                </button>
                            ) : isNext ? (
                                <button
                                    onClick={() => navigate(`/audit/${cat.id}`)}
                                    className="btn-primary text-xs px-4 py-2 w-auto flex-shrink-0"
                                >
                                    Start →
                                </button>
                            ) : null}
                        </div>
                    )
                })}
            </div>

            {/* Bottom CTA */}
            {allDone ? (
                <button className="btn-primary w-full py-3 text-base" onClick={() => navigate('/')}>
                    View my dashboard →
                </button>
            ) : (
                <button
                    className="btn-primary w-full py-3 text-base"
                    onClick={() => firstIncomplete && navigate(`/audit/${firstIncomplete.id}`)}
                >
                    {state.completedCats.length === 0
                        ? `Start with ${firstIncomplete?.name} →`
                        : `Continue with ${firstIncomplete?.name} →`}
                </button>
            )}
            </div>
        </div>
    )
}