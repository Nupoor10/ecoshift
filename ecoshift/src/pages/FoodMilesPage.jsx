import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { FOOD_DATA } from '../data'
import { analyseFoodMiles } from '../lib/ai'
import {
    ComposableMap,
    Geographies,
    Geography,
    Marker,
    Line,
} from 'react-simple-maps'
import { saveFoodMilesResult, loadFoodMilesHistory } from '../lib/db'

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

const UK_COORDS = [-0.1, 51.5]

const ING_COLORS = [
    '#1D9E75', '#378ADD', '#BA7517', '#7F77DD',
    '#D85A30', '#0F6E56', '#185FA5', '#854F0B',
]

export default function FoodMilesPage() {
    const { state } = useApp()
    const [query, setQuery]  = useState('')
    const [ingredients, setIngredients] = useState(null)
    const [loading, setLoading] = useState(false)
    const [usedAI, setUsedAI] = useState(false)
    const [error, setError] = useState(null) // New state for AI errors
    const [hoveredIng, setHoveredIng] = useState(null)
    const [history, setHistory] = useState([])

    useEffect(() => {
        if (!state.user) return
        loadFoodMilesHistory(state.user.id).then(setHistory)
    }, [state.user])

    async function analyse() {
        if (!query.trim()) return
        setLoading(true)
        setUsedAI(false)
        setError(null)
        setHoveredIng(null)

        let finalIngredients = null

        try {
            const data = await analyseFoodMiles(query)
            if (data.ingredients?.length > 0) {
                finalIngredients = data.ingredients
                setIngredients(finalIngredients)
                setUsedAI(true)
            }
        } catch (e) {
            console.error('Food miles AI failed:', e)
            // Set error message for the UI
            setError(e.message === 'RATE_LIMIT_EXCEEDED'
                ? 'AI daily limit reached. Showing estimated fallback data instead.'
                : 'AI service is currently unavailable. Showing estimated data.')
        }

        if (!finalIngredients) {
            const key = Object.keys(FOOD_DATA).find(k =>
                query.toLowerCase().includes(k.split(' ')[0])
            ) || 'default'
            finalIngredients = FOOD_DATA[key]
            setIngredients(finalIngredients)
        }

        // Save to DB if user is logged in
        if (state.user && finalIngredients) {
            await saveFoodMilesResult(state.user.id, query, finalIngredients)
            const updated = await loadFoodMilesHistory(state.user.id)
            setHistory(updated)
        }

        setLoading(false)
    }

    const totalKm  = ingredients ? Math.round(ingredients.reduce((s, i) => s + i.km, 0)) : 0
    const totalCo2 = ingredients ? ingredients.reduce((s, i) => s + i.co2, 0).toFixed(2) : 0
    const maxKm    = ingredients ? Math.max(...ingredients.map(i => i.km)) : 1
    const co2Num   = parseFloat(totalCo2)

    const contextText = co2Num > 1
        ? `This meal produces ${totalCo2} kg CO\u2082, equivalent to driving about ${Math.round(co2Num * 4)} km in a petrol car.`
        : `This is a relatively low-footprint meal at ${totalCo2} kg CO\u2082.`

    return (
        <div className="animate-fade-in">

            {/* Header */}
            <div className="mb-8">
                <h1 className="font-display text-4xl text-stone-900 mb-2">Food miles</h1>
                <p className="text-stone-500 text-base leading-relaxed max-w-lg">
                    Enter a recipe or meal to see where every ingredient travelled from to reach your plate.
                </p>
            </div>

            {/* Search */}
            <div className="flex gap-3 mb-3 max-w-2xl">
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && analyse()}
                    placeholder="e.g. avocado toast, chicken curry, spaghetti bolognese"
                    className="flex-1 text-sm px-4 py-3 border border-stone-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-forest-300"
                />
                <button
                    onClick={analyse}
                    disabled={loading || !query.trim()}
                    className="btn-primary px-8 py-3 w-auto"
                >
                    {loading ? 'Analysing...' : 'Analyse'}
                </button>
            </div>

            <div className="flex gap-2 flex-wrap mb-8">
                <span className="text-xs text-stone-400 self-center">Try:</span>
                {['spaghetti bolognese', 'avocado toast', 'salmon pasta', 'chicken curry'].map(meal => (
                    <button
                        key={meal}
                        onClick={() => setQuery(meal)}
                        className="text-xs px-3 py-1.5 rounded-full border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50 transition-all"
                    >
                        {meal}
                    </button>
                ))}
            </div>

            {/* AI Status / Error Messages */}
            <div className="mb-4">
                {usedAI && (
                    <span className="text-xs bg-forest-50 border border-forest-200 text-forest-700 px-3 py-1 rounded-full font-medium">
                        ✨ Live AI Analysis
                    </span>
                )}
                {error && (
                    <span className="text-xs bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1 rounded-full font-medium">
                        ⚠️ {error}
                    </span>
                )}
            </div>

            {/* Empty state */}
            {!ingredients && (
                <div className="card-pad text-center py-20 border-dashed max-w-2xl">
                    <p className="text-5xl mb-4">🗺</p>
                    <p className="font-display text-xl text-stone-600 mb-2">No recipe analysed yet</p>
                    <p className="text-stone-400 text-sm leading-relaxed max-w-xs mx-auto">
                        Enter a meal above to see where each ingredient comes from.
                    </p>
                </div>
            )}

            {/* Results */}
            {ingredients && (
                <div className="animate-fade-up">

                    {usedAI && (
                        <div className="flex items-center gap-2 mb-4">
              <span className="text-xs bg-forest-50 border border-forest-200 text-forest-700 px-3 py-1 rounded-full font-medium">
                Analysed by Gemini
              </span>
                        </div>
                    )}

                    {/* Map */}
                    <div className="card-pad mb-6">
                        <div className="flex items-center justify-between mb-3">
                            <p className="label">Ingredient origins map</p>
                            <p className="text-xs text-stone-400">Hover markers for details</p>
                        </div>

                        <div style={{ borderRadius: '12px', overflow: 'hidden', background: '#d4eaf7' }}>
                            <ComposableMap
                                projection="geoNaturalEarth1"
                                style={{ width: '100%', height: 'auto' }}
                            >
                                {/* Countries */}
                                <Geographies geography={GEO_URL}>
                                    {({ geographies }) =>
                                        geographies.map(geo => (
                                            <Geography
                                                key={geo.rsmKey}
                                                geography={geo}
                                                fill="#d4e9b8"
                                                stroke="#a8c98a"
                                                strokeWidth={0.3}
                                                style={{
                                                    default:  { outline: 'none' },
                                                    hover:    { outline: 'none', fill: '#c5dfa8' },
                                                    pressed:  { outline: 'none' },
                                                }}
                                            />
                                        ))
                                    }
                                </Geographies>

                                {/* Arcs from origin to UK */}
                                {ingredients.map((ing, i) => {

                                    const coords = [ing.lng, ing.lat]; // react-simple-maps expects [longitude, latitude]

                                    if (!ing.lat || !ing.lng) return null;

                                    const isSameAsUK =
                                        Math.abs(ing.lat - UK_COORDS[1]) < 1.5 &&
                                        Math.abs(ing.lng - UK_COORDS[0]) < 1.5;

                                    if (isSameAsUK) return null;
                                    return (
                                        <Line
                                            key={`line-${i}`}
                                            from={coords}
                                            to={UK_COORDS}
                                            stroke={ING_COLORS[i % ING_COLORS.length]}
                                            strokeWidth={hoveredIng === i ? 2 : 1}
                                            strokeLinecap="round"
                                            strokeDasharray={hoveredIng === i ? 'none' : '4 3'}
                                            opacity={hoveredIng !== null && hoveredIng !== i ? 0.15 : 0.7}
                                            style={{ transition: 'all 0.2s' }}
                                        />
                                    )
                                })}

                                {/* Ingredient origin markers */}
                                {ingredients.map((ing, i) => {
                                    const coords = [ing.lng, ing.lat];
                                    if (!ing.lat || !ing.lng) return null;
                                    const color  = ING_COLORS[i % ING_COLORS.length]
                                    const isHovered = hoveredIng === i

                                    return (
                                        <Marker
                                            key={`marker-${i}`}
                                            coordinates={coords}
                                            onMouseEnter={() => setHoveredIng(i)}
                                            onMouseLeave={() => setHoveredIng(null)}
                                        >
                                            {/* Glow ring */}
                                            <circle r={isHovered ? 12 : 8} fill={color} opacity={0.18} />
                                            {/* Main dot */}
                                            <circle
                                                r={isHovered ? 7 : 5}
                                                fill={color}
                                                stroke="#fff"
                                                strokeWidth={1.5}
                                                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                                                opacity={hoveredIng !== null && !isHovered ? 0.3 : 1}
                                            />
                                            {/* Tooltip on hover */}
                                            {isHovered && (
                                                <foreignObject x={8} y={-36} width={160} height={60} style={{ overflow: 'visible' }}>
                                                    <div style={{
                                                        background:   '#fff',
                                                        border:       `1.5px solid ${color}`,
                                                        borderRadius: '8px',
                                                        padding:      '5px 9px',
                                                        fontSize:     '11px',
                                                        whiteSpace:   'nowrap',
                                                        boxShadow:    '0 2px 10px rgba(0,0,0,0.12)',
                                                        pointerEvents:'none',
                                                    }}>
                                                        <p style={{ fontWeight: 600, color, margin: '0 0 2px' }}>
                                                            {ing.flag} {ing.name}
                                                        </p>
                                                        <p style={{ color: '#6e655a', margin: 0 }}>
                                                            {ing.origin} · {ing.km.toLocaleString()} km
                                                        </p>
                                                    </div>
                                                </foreignObject>
                                            )}
                                        </Marker>
                                    )
                                })}

                                {/* UK marker */}
                                <Marker coordinates={UK_COORDS}>
                                    <circle r={10}  fill="#1D9E75" opacity={0.2} />
                                    <circle r={5}   fill="#1D9E75" stroke="#fff" strokeWidth={2} />
                                    <circle r={2}   fill="#fff" />
                                    <text
                                        x={10} y={4}
                                        fontSize={10}
                                        fontWeight={600}
                                        fill="#1D9E75"
                                        fontFamily="sans-serif"
                                    >
                                        You (UK)
                                    </text>
                                </Marker>

                            </ComposableMap>
                        </div>

                        {/* Legend */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px', paddingTop: '10px', borderTop: '0.5px solid var(--color-border-tertiary)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#1D9E75' }} />
                                <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>You (UK)</span>
                            </div>
                            {ingredients.map((ing, i) => (
                                <div
                                    key={i}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '5px',
                                        cursor: 'pointer',
                                        opacity: hoveredIng !== null && hoveredIng !== i ? 0.35 : 1,
                                        transition: 'opacity 0.2s',
                                    }}
                                    onMouseEnter={() => setHoveredIng(i)}
                                    onMouseLeave={() => setHoveredIng(null)}
                                >
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: ING_COLORS[i % ING_COLORS.length], flexShrink: 0 }} />
                                    <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                    {ing.flag} {ing.name}
                  </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Two column */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

                        {/* LEFT — ingredient list */}
                        <div className="card-pad">
                            <p className="label mb-4">Ingredient breakdown</p>
                            <div className="flex flex-col divide-y divide-stone-100">
                                {ingredients.map((ing, i) => (
                                    <div
                                        key={i}
                                        className="py-3 first:pt-0 last:pb-0"
                                        style={{
                                            opacity: hoveredIng !== null && hoveredIng !== i ? 0.35 : 1,
                                            transition: 'opacity 0.2s',
                                        }}
                                        onMouseEnter={() => setHoveredIng(i)}
                                        onMouseLeave={() => setHoveredIng(null)}
                                    >
                                        <div className="flex items-center gap-3 mb-2">
                                            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: ING_COLORS[i % ING_COLORS.length], flexShrink: 0 }} />
                                            <span className="text-xl w-6 text-center flex-shrink-0">{ing.flag}</span>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-stone-800">{ing.name}</p>
                                                <p className="text-xs text-stone-400">{ing.origin}</p>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className={`text-sm font-semibold ${ing.km > 5000 ? 'text-red-600' : ing.km > 2000 ? 'text-amber-600' : 'text-forest-600'}`}>
                                                    {ing.km.toLocaleString()} km
                                                </p>
                                                <p className="text-xs text-stone-400">{ing.co2} kg CO&#x2082;</p>
                                            </div>
                                        </div>
                                        <div className="ml-10 h-2 bg-stone-100 rounded-full overflow-hidden mb-2">
                                            <div
                                                className="h-full rounded-full progress-fill"
                                                style={{
                                                    width: `${Math.round((ing.km / maxKm) * 100)}%`,
                                                    background: ing.km > 5000 ? '#fca5a5' : ing.km > 2000 ? '#fcd34d' : '#87cf87',
                                                }}
                                            />
                                        </div>
                                        {ing.swap && (
                                            <div className="ml-10 flex items-center gap-2">
                                                <span className="text-xs text-stone-400">Swap:</span>
                                                <span className="text-xs bg-forest-50 border border-forest-200 text-forest-700 px-2 py-0.5 rounded-full">
                          {ing.swap}
                        </span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT — metrics */}
                        <div className="flex flex-col gap-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="metric-card">
                                    <p className="label mb-2">Total food miles</p>
                                    <p className="text-3xl font-semibold text-stone-900">{totalKm.toLocaleString()}</p>
                                    <p className="text-xs text-stone-400 mt-1">km travelled</p>
                                </div>
                                <div className="metric-card">
                                    <p className="label mb-2">Meal CO&#x2082;</p>
                                    <p className="text-3xl font-semibold text-stone-900">{totalCo2}</p>
                                    <p className="text-xs text-stone-400 mt-1">kg per serving</p>
                                </div>
                            </div>

                            <div className="card-pad">
                                <p className="label mb-4">CO&#x2082; per ingredient</p>
                                {ingredients.map((ing, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center gap-3 mb-2 last:mb-0"
                                        style={{ opacity: hoveredIng !== null && hoveredIng !== i ? 0.35 : 1, transition: 'opacity 0.2s' }}
                                        onMouseEnter={() => setHoveredIng(i)}
                                        onMouseLeave={() => setHoveredIng(null)}
                                    >
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: ING_COLORS[i % ING_COLORS.length], flexShrink: 0 }} />
                                        <span className="text-xs text-stone-600 flex-1 truncate">{ing.name}</span>
                                        <div className="w-24 h-2 bg-stone-100 rounded-full overflow-hidden flex-shrink-0">
                                            <div className="h-full rounded-full" style={{
                                                width: `${Math.round((ing.co2 / Math.max(...ingredients.map(x => x.co2))) * 100)}%`,
                                                background: ING_COLORS[i % ING_COLORS.length],
                                            }} />
                                        </div>
                                        <span className="text-xs font-medium text-stone-600 w-14 text-right flex-shrink-0">
                      {ing.co2} kg
                    </span>
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-2xl p-5 border" style={{ background: '#fefce8', borderColor: '#fde68a' }}>
                                <p className="text-sm font-semibold text-amber-900 mb-2">For context</p>
                                <p className="text-xs text-amber-800 leading-relaxed">{contextText}</p>
                            </div>

                            {ingredients.some(ing => ing.swap) && (
                                <div className="card-pad">
                                    <p className="label mb-3">Local swap suggestions</p>
                                    <div className="flex flex-col gap-3">
                                        {ingredients.filter(ing => ing.swap).map((ing, i) => (
                                            <div key={i} className="flex items-start gap-3">
                                                <span className="text-base flex-shrink-0">{ing.flag}</span>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium text-stone-700">
                                                        {ing.name}
                                                        <span className="text-stone-400 font-normal mx-1">from {ing.origin}</span>
                                                        <span className="text-red-500">({ing.km.toLocaleString()} km)</span>
                                                    </p>
                                                    <div className="flex items-center gap-1 mt-1">
                                                        <span className="text-xs text-stone-400">Replace with:</span>
                                                        <span className="text-xs bg-forest-50 border border-forest-200 text-forest-700 px-2 py-0.5 rounded-full">
                              {ing.swap}
                            </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Past recipes — only shown to logged-in users */}
            {state.user && history.length > 0 && (
                <div className="mt-8">
                    <p className="label mb-3">Your past recipes</p>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {history.map((item, i) => (
                            <button
                                key={i}
                                onClick={() => setQuery(item.recipe_name)}
                                className="card-pad flex items-center gap-3 text-left hover:border-stone-300 transition-all w-full"
                            >
                                <span className="text-xl flex-shrink-0">🍽</span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-stone-800 capitalize">{item.recipe_name}</p>
                                    <p className="text-xs text-stone-400">
                                        {item.total_km.toLocaleString()} km · {item.total_co2} kg CO&#x2082;
                                    </p>
                                </div>
                                <span className="text-xs text-stone-400 flex-shrink-0">
            {new Date(item.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
          </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}