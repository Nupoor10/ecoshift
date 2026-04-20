import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { UK_AVERAGE_KG, TREE_KG_PER_YEAR } from '../data'
import AuthGate from '../components/AuthGate'
import { saveCheckin, addPoints } from '../lib/db'

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function getWeekDates() {
  const today = new Date()
  const dayOfWeek = (today.getDay() + 6) % 7 // 0=Mon, 6=Sun
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - dayOfWeek + i)
    return d.toISOString().split('T')[0]
  })
}

export default function TrackPage() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const { committed, savedKg, totalKg, streak, user } = state

  const today        = new Date().toISOString().split('T')[0]
  const todayLabel   = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  const todayDayIndex = (new Date().getDay() + 6) % 7
  const weekDates    = getWeekDates()

  // Which day is selected for check-in (null = no panel open)
  const [selectedDayIdx, setSelectedDayIdx]   = useState(null)
  const [selectedFixes, setSelectedFixes]     = useState([])
  const [showAuthGate, setShowAuthGate]       = useState(false)

  const trees    = Math.round(savedKg / TREE_KG_PER_YEAR)
  const flights  = (savedKg / 255).toFixed(1)
  const pctBelow = totalKg > 0 ? Math.round((1 - totalKg / UK_AVERAGE_KG) * 100) : null

  function isCheckedIn(dateStr) {
    return state.checkIns.some(c => c.date === dateStr)
  }

  function isDayAvailable(dayIdx) {
    // Can check in for any day up to and including today, not future days
    return dayIdx <= todayDayIndex
  }

  function handleDayClick(dayIdx) {
    if (!user) { setShowAuthGate(true); return }
    if (!isDayAvailable(dayIdx)) return
    if (isCheckedIn(weekDates[dayIdx])) return // already checked in

    // Toggle the panel — clicking same day closes it
    if (selectedDayIdx === dayIdx) {
      setSelectedDayIdx(null)
      setSelectedFixes([])
    } else {
      setSelectedDayIdx(dayIdx)
      setSelectedFixes([])
    }
  }

  function toggleFix(key) {
    setSelectedFixes(prev =>
        prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    )
  }

  async function submitCheckin() {
    if (!user || selectedDayIdx === null) return

    const dateStr      = weekDates[selectedDayIdx]
    const pointsEarned = 10 + selectedFixes.length * 5
    const fixIds       = selectedFixes.map(key => {
      const [catId, idx] = key.split('__')
      return { catId, idx: parseInt(idx) }
    })

    await saveCheckin(user.id, dateStr, fixIds, pointsEarned)
    await addPoints(user.id, pointsEarned)

    dispatch({ type: 'ADD_CHECKIN', checkIn: { date: dateStr, fixIds } })
    dispatch({ type: 'ADD_POINTS', amount: pointsEarned })

    setSelectedDayIdx(null)
    setSelectedFixes([])
  }

  const checkedInCount = weekDates.filter(d => isCheckedIn(d)).length

  return (
      <div className="animate-fade-in">

        <div className="mb-8">
          <h1 className="font-display text-4xl text-stone-900 mb-2">My changes</h1>
          <p className="text-stone-500 text-base">
            Track your progress and see the real-world impact of your pledges.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* ── LEFT ─────────────────────────────────────── */}
          <div className="flex flex-col gap-5">

            {/* Streak + check-in */}
            <div className="card-pad">
              <div className="flex items-center justify-between mb-1">
                <p className="label">This week</p>
                <span className="text-xs text-stone-400">
                {checkedInCount} / 7 days checked in
              </span>
              </div>
              <p className="text-xs text-stone-400 mb-3">{todayLabel}</p>

              {/* Day buttons */}
              <div className="flex gap-2 mb-3">
                {DAYS.map((day, i) => {
                  const dateStr   = weekDates[i]
                  const checked   = isCheckedIn(dateStr)
                  const isToday   = i === todayDayIndex
                  const isFuture  = i > todayDayIndex
                  const isSelected = selectedDayIdx === i

                  return (
                      <button
                          key={i}
                          onClick={() => handleDayClick(i)}
                          disabled={isFuture || checked}
                          title={
                            isFuture
                                ? 'Future day'
                                : checked
                                    ? 'Already checked in'
                                    : `Check in for ${new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long' })}`
                          }
                          className={`flex-1 h-9 rounded-xl flex items-center justify-center text-xs font-medium transition-all ${
                              checked
                                  ? 'bg-forest-600 text-white cursor-default'
                                  : isSelected
                                      ? 'bg-forest-100 border-2 border-forest-500 text-forest-700'
                                      : isToday
                                          ? 'bg-forest-50 border-2 border-forest-300 text-forest-600 hover:bg-forest-100 cursor-pointer'
                                          : isFuture
                                              ? 'bg-stone-50 text-stone-300 cursor-not-allowed'
                                              : 'bg-stone-100 text-stone-500 hover:bg-forest-50 hover:border hover:border-forest-200 cursor-pointer'
                          }`}
                      >
                        {checked ? '✓' : day}
                      </button>
                  )
                })}
              </div>

              <p className="text-xs text-stone-400 mb-3">
                {selectedDayIdx !== null
                    ? `Checking in for ${new Date(weekDates[selectedDayIdx]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}`
                    : 'Tap any past day to check in'}
              </p>

              {/* Check-in panel — shown when a day is selected */}
              {selectedDayIdx !== null && (
                  <div>
                    <p className="text-xs font-medium text-stone-700 mb-1">
                      Which fixes did you stick to?
                    </p>
                    <p className="text-xs text-stone-400 mb-3">
                      +10 pts for checking in · +5 pts per fix completed
                    </p>

                    {committed.length === 0 ? (
                        <p className="text-xs text-stone-400 mb-3">
                          No fixes committed yet.{' '}
                          <button onClick={() => navigate('/fixes')} className="underline text-forest-600">
                            Go to fixes
                          </button>
                        </p>
                    ) : (
                        <div className="flex flex-col gap-2 mb-3">
                          {committed.map((c, i) => {
                            const key     = `${c.catId}__${c.idx}`
                            const checked = selectedFixes.includes(key)
                            return (
                                <div
                                    key={i}
                                    onClick={() => toggleFix(key)}
                                    className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                                        checked
                                            ? 'border-forest-400 bg-forest-50'
                                            : 'border-stone-200 bg-white hover:border-stone-300'
                                    }`}
                                >
                                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                      checked ? 'bg-forest-500 border-forest-500' : 'border-stone-300'
                                  }`}>
                                    {checked && (
                                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                          <path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                  </div>
                                  <span className="text-base">{c.icon}</span>
                                  <span className="text-xs text-stone-700 flex-1">{c.title}</span>
                                  {checked && (
                                      <span className="text-xs text-forest-600 font-medium">+5 pts</span>
                                  )}
                                </div>
                            )
                          })}
                        </div>
                    )}

                    <div className="flex gap-2">
                      <button onClick={submitCheckin} className="btn-primary flex-1 py-2 text-sm">
                        Check in (+{10 + selectedFixes.length * 5} pts)
                      </button>
                      <button
                          onClick={() => { setSelectedDayIdx(null); setSelectedFixes([]) }}
                          className="btn-ghost px-4 py-2 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
              )}

              {/* Prompt to check in today if not done and no day selected */}
              {selectedDayIdx === null && !isCheckedIn(today) && (
                  <button
                      onClick={() => handleDayClick(todayDayIndex)}
                      className="w-full py-2.5 text-sm rounded-xl border font-medium bg-white border-stone-200 text-stone-700 hover:bg-forest-50 hover:border-forest-200 cursor-pointer transition-all"
                  >
                    {user ? 'Check in for today (+10 pts)' : 'Sign in to check in'}
                  </button>
              )}

              {selectedDayIdx === null && isCheckedIn(today) && (
                  <div className="w-full py-2.5 text-sm rounded-xl bg-forest-50 border border-forest-200 text-forest-600 text-center font-medium">
                    Checked in today
                  </div>
              )}
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="metric-card">
                <p className="label mb-1">Changes committed</p>
                <p className="text-3xl font-semibold text-stone-900">{committed.length}</p>
              </div>
              <div className="metric-card">
                <p className="label mb-1">CO&#x2082; you can save</p>
                <p className="text-3xl font-semibold text-forest-600">
                  {savedKg}
                  <span className="text-sm font-normal text-stone-400"> kg/yr</span>
                </p>
              </div>
            </div>

            {/* Impact visualisations */}
            <div>
              <p className="label mb-3">Impact of your changes</p>
              {savedKg === 0 ? (
                  <div className="card-pad text-center py-12">
                    <p className="text-4xl mb-3">🌱</p>
                    <p className="text-stone-500 text-sm leading-relaxed max-w-xs mx-auto">
                      Commit to changes in the fixes page to see your real-world impact here.
                    </p>
                    <button onClick={() => navigate('/fixes')} className="btn-primary mt-4 px-6 py-2 text-sm w-auto inline-block">
                      See my fixes
                    </button>
                  </div>
              ) : (
                  <ImpactVisuals savedKg={savedKg} totalKg={totalKg} trees={trees} flights={flights} pctBelow={pctBelow} />
              )}
            </div>

          </div>

          {/* ── RIGHT ────────────────────────────────────── */}
          <div className="flex flex-col gap-5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="label">Your pledged changes</p>
                {committed.length > 0 && (
                    <button onClick={() => navigate('/fixes')} className="text-xs text-forest-600 underline underline-offset-2">
                      Add more fixes
                    </button>
                )}
              </div>
              {committed.length === 0 ? (
                  <div className="card-pad text-center py-12">
                    <p className="text-4xl mb-3">📋</p>
                    <p className="text-stone-500 text-sm leading-relaxed max-w-xs mx-auto mb-4">
                      {user
                          ? 'No changes committed yet. Go to the fixes page and commit to the changes you want to make.'
                          : 'Sign in to commit to fixes and track your progress.'}
                    </p>
                    <button
                        onClick={() => user ? navigate('/fixes') : setShowAuthGate(true)}
                        className="btn-primary px-6 py-2 text-sm w-auto inline-block"
                    >
                      {user ? 'See my fixes' : 'Sign in'}
                    </button>
                  </div>
              ) : (
                  <div className="flex flex-col gap-3">
                    {committed.map((c, i) => (
                        <div key={i} className="card-pad flex items-center gap-4">
                          <span className="text-2xl flex-shrink-0">{c.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-stone-800 truncate">{c.title}</p>
                            <p className="text-xs text-stone-400 mt-0.5">{c.cat}</p>
                          </div>
                          <span className="saving-pill flex-shrink-0">-{c.saving} kg/yr</span>
                        </div>
                    ))}
                    <div className="rounded-2xl p-4 border mt-1" style={{ background: '#f0faf0', borderColor: '#b8e4b8' }}>
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-forest-800">Total annual saving</p>
                        <p className="text-xl font-bold text-forest-700">
                          {savedKg.toLocaleString()}
                          <span className="text-sm font-normal ml-1">kg CO&#x2082;/yr</span>
                        </p>
                      </div>
                      <p className="text-xs text-forest-600 mt-1">
                        Equivalent to {trees} trees absorbing carbon for a year
                      </p>
                    </div>
                  </div>
              )}
            </div>

            <div className="card-pad">
              <p className="label mb-3">Points earned</p>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <p className="text-2xl font-bold text-stone-900">{state.points}</p>
                  <p className="text-xs text-stone-400 mt-1">Total pts</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-forest-600">{state.completedCats.length * 100}</p>
                  <p className="text-xs text-stone-400 mt-1">From audits</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-600">{committed.length * 50}</p>
                  <p className="text-xs text-stone-400 mt-1">From fixes</p>
                </div>
              </div>
              <button onClick={() => navigate('/rewards')} className="btn-ghost w-full mt-4 py-2 text-sm">
                View rewards and vouchers
              </button>
            </div>
          </div>

        </div>

        {showAuthGate && (
            <AuthGate
                message="Sign in to track your committed changes, check in daily, and earn rewards."
                onClose={() => setShowAuthGate(false)}
            />
        )}

        <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
        @keyframes barGrow {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
      `}</style>
      </div>
  )
}

// ── Impact Visuals ────────────────────────────────────────────────────────────

function ImpactVisuals({ savedKg, totalKg, trees, flights, pctBelow }) {
  const [activeCard, setActiveCard] = useState(0)

  const cards = [
    {
      id: 'trees',
      title: 'Trees equivalent',
      icon: '🌳',
      color: '#1D9E75',
      lightBg: '#f0faf4',
      render: () => <TreesViz trees={trees} savedKg={savedKg} />,
    },
    {
      id: 'ocean',
      title: 'Ocean saved',
      icon: '🌊',
      color: '#0284c7',
      lightBg: '#f0f9ff',
      render: () => <OceanViz savedKg={savedKg} />,
    },
    {
      id: 'comparison',
      title: 'vs UK average',
      icon: '📊',
      color: '#BA7517',
      lightBg: '#fffbf0',
      render: () => <ComparisonViz totalKg={totalKg} savedKg={savedKg} pctBelow={pctBelow} />,
    },
  ]

  const active = cards[activeCard]

  return (
      <div style={{ background: active.lightBg, border: `0.5px solid ${active.color}33`, borderRadius: '16px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: `0.5px solid ${active.color}22` }}>
          {cards.map((c, i) => (
              <button
                  key={c.id}
                  onClick={() => setActiveCard(i)}
                  style={{
                    flex: 1, padding: '10px 4px', fontSize: '11px',
                    fontWeight: activeCard === i ? 600 : 400,
                    color: activeCard === i ? active.color : '#a0998e',
                    background: 'transparent', border: 'none',
                    borderBottom: activeCard === i ? `2px solid ${active.color}` : '2px solid transparent',
                    cursor: 'pointer', transition: 'all 0.15s',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
                  }}
              >
                <span style={{ fontSize: '16px' }}>{c.icon}</span>
                {c.title}
              </button>
          ))}
        </div>
        <div style={{ padding: '1.25rem' }}>
          {active.render()}
        </div>
      </div>
  )
}

function TreesViz({ trees, savedKg }) {
  const display = Math.min(trees, 40)
  return (
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '4px' }}>
          <span style={{ fontSize: '32px', fontWeight: 700, color: '#1D9E75', lineHeight: 1 }}>{trees}</span>
          <span style={{ fontSize: '13px', color: '#0F6E56' }}>trees absorbing CO&#x2082; for a full year</span>
        </div>
        <p style={{ fontSize: '12px', color: '#5a8a70', marginBottom: '1rem' }}>
          Your {savedKg.toLocaleString()} kg saving equals the annual absorption of {trees} mature trees
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '4px', marginBottom: trees > 40 ? '8px' : '0' }}>
          {Array.from({ length: display }, (_, i) => (
              <div key={i} style={{ textAlign: 'center', fontSize: '22px' }}>🌳</div>
          ))}
        </div>
        {trees > 40 && (
            <p style={{ fontSize: '11px', color: '#5a8a70', textAlign: 'right', marginBottom: '0.5rem' }}>
              + {trees - 40} more trees not shown
            </p>
        )}
        <div style={{ marginTop: '1rem', padding: '10px 12px', background: 'rgba(29,158,117,0.08)', borderRadius: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span style={{ fontSize: '11px', color: '#0F6E56', fontWeight: 500 }}>Annual CO&#x2082; absorbed</span>
            <span style={{ fontSize: '11px', color: '#0F6E56', fontWeight: 600 }}>{savedKg.toLocaleString()} kg</span>
          </div>
          <div style={{ height: '6px', background: 'rgba(29,158,117,0.15)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: '100%', background: 'linear-gradient(90deg, #1D9E75, #52b352)', borderRadius: '3px' }} />
          </div>
        </div>
      </div>
  )
}

function OceanViz({ savedKg }) {
  const LITRES_PER_KG = 3650
  const litresSaved   = savedKg * LITRES_PER_KG
  const bathtubs      = Math.round(litresSaved / 300)
  const swimmingPools = (litresSaved / 2500000).toFixed(1)
  const COLS = 10, ROWS = 6
  const totalCells  = COLS * ROWS
  const filledCells = Math.min(totalCells, Math.round((Math.min(bathtubs, 5000) / 5000) * totalCells))
  const SEA_CREATURES = ['🐠', '🐟', '🦈', '🐙', '🦑', '🐡', '🦞', '🦀', '🐚', '🪸']
  const creatureCount = Math.min(Math.floor(savedKg / 100), 10)

  return (
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '4px' }}>
        <span style={{ fontSize: '32px', fontWeight: 700, color: '#0284c7', lineHeight: 1 }}>
          {litresSaved >= 1000000 ? `${(litresSaved / 1000000).toFixed(1)}M` : litresSaved >= 1000 ? `${Math.round(litresSaved / 1000)}k` : Math.round(litresSaved).toLocaleString()}
        </span>
          <span style={{ fontSize: '13px', color: '#0369a1' }}>litres of ocean water protected from acidification</span>
        </div>
        <p style={{ fontSize: '12px', color: '#5a8aaa', marginBottom: '1.25rem' }}>
          CO&#x2082; dissolves into seawater making it more acidic, bleaching coral and harming marine life
        </p>
        <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', background: '#e0f2fe', padding: '12px', marginBottom: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: '3px' }}>
            {Array.from({ length: totalCells }, (_, i) => {
              const filled = i < filledCells
              const depth  = Math.floor(i / COLS) / ROWS
              return (
                  <div key={i} style={{
                    height: '18px', borderRadius: '3px',
                    background: filled ? `hsl(${200 + depth * 20}, ${70 - depth * 10}%, ${55 - depth * 12}%)` : 'rgba(186,230,253,0.4)',
                    border: `0.5px solid ${filled ? 'rgba(2,132,199,0.2)' : 'rgba(186,230,253,0.5)'}`,
                  }} />
              )
            })}
          </div>
          {creatureCount > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px', justifyContent: 'center' }}>
                {SEA_CREATURES.slice(0, creatureCount).map((c, i) => (
                    <span key={i} style={{ fontSize: '18px' }}>{c}</span>
                ))}
              </div>
          )}
          <p style={{ fontSize: '10px', color: '#0369a1', textAlign: 'center', marginTop: '6px', opacity: 0.7 }}>
            Each cell represents protected ocean water
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '1rem' }}>
          <div style={{ background: 'rgba(2,132,199,0.08)', borderRadius: '10px', padding: '10px 12px', border: '1px solid rgba(2,132,199,0.15)' }}>
            <p style={{ fontSize: '18px', fontWeight: 700, color: '#0284c7', margin: '0 0 2px' }}>{bathtubs.toLocaleString()}</p>
            <p style={{ fontSize: '11px', color: '#0369a1', margin: 0 }}>bathtubs of protected water</p>
          </div>
          <div style={{ background: 'rgba(2,132,199,0.08)', borderRadius: '10px', padding: '10px 12px', border: '1px solid rgba(2,132,199,0.15)' }}>
            <p style={{ fontSize: '18px', fontWeight: 700, color: '#0284c7', margin: '0 0 2px' }}>{swimmingPools}</p>
            <p style={{ fontSize: '11px', color: '#0369a1', margin: 0 }}>Olympic swimming pools</p>
          </div>
        </div>
        <div style={{ padding: '10px 12px', background: 'rgba(2,132,199,0.06)', borderRadius: '10px', border: '1px solid rgba(2,132,199,0.12)' }}>
          <p style={{ fontSize: '12px', color: '#0369a1', margin: 0, lineHeight: 1.5 }}>
            Ocean acidification has increased by 26% since the industrial revolution. Every kg of CO&#x2082; you avoid helps protect coral reefs, shellfish, and marine ecosystems.
          </p>
        </div>
      </div>
  )
}

function ComparisonViz({ totalKg, savedKg, pctBelow }) {
  const UK_AVG   = 10000
  const maxScale = Math.max(totalKg, UK_AVG, 1)
  const yourPct  = Math.round((totalKg / maxScale) * 100)
  const ukPct    = Math.round((UK_AVG  / maxScale) * 100)
  const afterPct = Math.round(((totalKg - savedKg) / maxScale) * 100)
  const isBelow  = pctBelow !== null && pctBelow > 0

  const bars = [
    { label: 'Your current footprint', kg: totalKg, pct: yourPct, color: isBelow ? '#1D9E75' : '#BA7517', bg: isBelow ? 'rgba(29,158,117,0.1)' : 'rgba(186,117,23,0.1)' },
    { label: 'After committed changes', kg: Math.max(0, totalKg - savedKg), pct: afterPct, color: '#52b352', bg: 'rgba(82,179,82,0.1)', dashed: true },
    { label: 'UK average', kg: UK_AVG, pct: ukPct, color: '#fca5a5', bg: 'rgba(252,165,165,0.1)' },
  ]

  return (
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '4px' }}>
        <span style={{ fontSize: '32px', fontWeight: 700, color: isBelow ? '#1D9E75' : '#BA7517', lineHeight: 1 }}>
          {pctBelow !== null ? `${Math.abs(pctBelow)}%` : '—'}
        </span>
          <span style={{ fontSize: '13px', color: isBelow ? '#0F6E56' : '#854F0B' }}>
          {isBelow ? 'below' : 'above'} the UK average
        </span>
        </div>
        <p style={{ fontSize: '12px', color: '#8a806e', marginBottom: '1.5rem' }}>
          Committing to changes could reduce your footprint by a further {savedKg.toLocaleString()} kg/yr
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '1rem' }}>
          {bars.map((bar, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '11px', color: '#6e655a', fontWeight: i === 0 ? 600 : 400 }}>
                {bar.label}
                {bar.dashed && (
                    <span style={{ marginLeft: '6px', fontSize: '10px', background: 'rgba(82,179,82,0.15)', color: '#2d8f2d', padding: '1px 6px', borderRadius: '99px' }}>
                    projected
                  </span>
                )}
              </span>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: bar.color }}>{bar.kg.toLocaleString()} kg</span>
                </div>
                <div style={{ height: '28px', background: bar.bg, borderRadius: '6px', overflow: 'hidden', border: bar.dashed ? `1.5px dashed ${bar.color}55` : `1px solid ${bar.color}33` }}>
                  <div style={{
                    height: '100%', width: `${bar.pct}%`, background: bar.color, borderRadius: '4px',
                    display: 'flex', alignItems: 'center', paddingLeft: '8px',
                    animation: 'barGrow 0.7s ease forwards', animationDelay: `${i * 150}ms`,
                    transformOrigin: 'left', transform: 'scaleX(0)',
                  }}>
                <span style={{ fontSize: '10px', color: '#fff', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {(bar.kg / 1000).toFixed(1)}t
                </span>
                  </div>
                </div>
              </div>
          ))}
        </div>
        {savedKg > 0 && (
            <div style={{ padding: '10px 12px', background: 'rgba(82,179,82,0.1)', borderRadius: '10px', border: '1px solid rgba(82,179,82,0.25)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px' }}>⬇️</span>
              <p style={{ fontSize: '12px', color: '#27500A', lineHeight: 1.4, margin: 0 }}>
                Your committed changes would bring you from <strong>{(totalKg / 1000).toFixed(1)}t</strong> down to <strong>{((totalKg - savedKg) / 1000).toFixed(1)}t</strong> CO&#x2082;/yr
              </p>
            </div>
        )}
      </div>
  )
}