import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data'
import { personaliseFixesWithGemini } from '../lib/ai'
import { savePersonalisedTips, loadPersonalisedTips } from '../lib/db'

export default function ResultPage() {
  const { catId }    = useParams()
  const navigate     = useNavigate()
  const { state, dispatch } = useApp()

  const cat = CATEGORIES.find(c => c.id === catId)
  if (!cat) { navigate('/'); return null }

  const score = state.scores[catId] || 0
  const [personalTips, setPersonalTips] = useState({})
  const [loading, setLoading]           = useState(false)
  const [aiError, setAiError]           = useState(false)

  useEffect(() => {
    async function loadOrGenerate() {
      // If logged in, check DB for cached tips first
      if (state.user) {
        const cached = await loadPersonalisedTips(state.user.id, catId)
        if (cached) {
          const tips = {}
          cached.forEach(f => { tips[f.idx] = f.personal_tip })
          setPersonalTips(tips)
          return // Use cache, skip AI call
        }
      }

      // No cache or not logged in — call Gemini
      setLoading(true)
      setAiError(false)
      try {
        const data = await personaliseFixesWithGemini(cat, state.answers[catId] || {})
        const tips = {}
        data.personalised_fixes?.forEach(f => { tips[f.idx] = f.personal_tip })
        setPersonalTips(tips)

        // Save to DB if logged in so we never call AI again for this category
        if (state.user) {
          await savePersonalisedTips(state.user.id, catId, data.personalised_fixes)
        }
      } catch (e) {
        console.error('AI personalisation failed:', e)
        setAiError(true)
      } finally {
        setLoading(false)
      }
    }

    loadOrGenerate()
  }, [catId])

  function commitFix(idx) {
    const fix = cat.fixes[idx];

    const finalDesc = personalTips[idx] || fix.desc;

    dispatch({
      type: 'COMMIT_CHANGE',
      change: {
        catId,
        idx,
        title:  fix.title,
        icon:   fix.icon,
        saving: fix.saving,
        effort: fix.effort,
        cat:    cat.name,
        desc:   finalDesc,
      },
    });
  }

  const isCommitted = idx => state.committed.some(c => c.catId === catId && c.idx === idx)

  const gradeColor = score < 800 ? 'text-forest-600' : score < 1800 ? 'text-amber-600' : 'text-red-600'
  const gradeLabel = score < 800 ? 'Low impact' : score < 1800 ? 'Moderate impact' : 'High impact'

  const effortStyle = {
    low:    'tag-low',
    medium: 'tag-medium',
    high:   'tag-high',
  }

  return (
      <div className="min-h-screen bg-stone-50 max-w-lg mx-auto">
        <div className="px-4 pt-5">

          {/* Header */}
          <div className="flex items-center gap-2 mb-5">
            <button onClick={() => navigate('/')} className="btn-ghost text-sm px-3 py-1.5">
              Dashboard
            </button>
            <span className="text-stone-400 text-sm ml-auto">{cat.icon} {cat.name}</span>
          </div>

          {/* Score card */}
          <div
              className="rounded-2xl p-5 mb-6 border"
              style={{ background: cat.color.bg, borderColor: cat.color.border }}
          >
            <p className="text-sm font-medium mb-1" style={{ color: cat.color.text }}>
              Your {cat.name.toLowerCase()} footprint
            </p>
            <div className="flex items-baseline gap-2 mb-1">
            <span className="text-4xl font-display" style={{ color: cat.color.badge }}>
              {Math.round(score / 100) * 100}
            </span>
              <span className="text-sm" style={{ color: cat.color.text }}>kg CO&#x2082; / year</span>
            </div>
            <span className={`text-xs font-medium ${gradeColor}`}>{gradeLabel}</span>

            {/* AI status */}
            <div className="mt-3">
              {loading && (
                  <p className="text-xs opacity-70" style={{ color: cat.color.text }}>
                    Personalising your fixes with AI...
                  </p>
              )}
              {aiError && (
                  <p className="text-xs opacity-60" style={{ color: cat.color.text }}>
                    Showing standard recommendations
                  </p>
              )}
              {!loading && !aiError && Object.keys(personalTips).length > 0 && (
                  <p className="text-xs opacity-70" style={{ color: cat.color.text }}>
                    Personalised just for you
                  </p>
              )}
            </div>
          </div>

          {/* Fix cards */}
          <p className="label mb-3">Recommended changes</p>
          <div className="flex flex-col gap-3 pb-8">
            {cat.fixes.map((fix, i) => {
              const committed = isCommitted(i)
              return (
                  <div
                      key={i}
                      className={`card-pad animate-fade-up stagger-${i + 1}`}
                  >
                    <div className="flex items-start gap-3 mb-2">
                      <span className="text-2xl">{fix.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-stone-800 text-sm leading-snug">
                          {fix.title}
                        </p>
                      </div>
                      <span className="saving-pill flex-shrink-0">
                    -{fix.saving} kg/yr
                  </span>
                    </div>

                    {/* Show AI tip if available, fallback to static desc */}
                    {loading ? (
                        <div style={{
                          height: '48px',
                          background: 'var(--color-background-secondary)',
                          borderRadius: '8px',
                          marginBottom: '12px',
                          animation: 'pulse 1.5s ease-in-out infinite',
                        }} />
                    ) : personalTips[i] ? (
                        // 🎨 AI-STYLED DESCRIPTION
                        <div className="relative mb-3 p-3 bg-gradient-to-r from-forest-50 to-transparent border border-forest-100 rounded-xl">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="text-sm">✨</span>
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-forest-700">
                              EcoShift AI
                            </span>
                          </div>
                          <p className="text-xs text-forest-800 leading-relaxed">
                            {personalTips[i]}
                          </p>
                        </div>
                    ) : (
                        // 🪨 STANDARD HARDCODED DESCRIPTION
                        <p className="text-xs text-stone-500 leading-relaxed mb-3">
                          {fix.desc}
                        </p>
                    )}

                    <div className="flex items-center gap-2">
                      <span className={effortStyle[fix.effort]}>{fix.effort} effort</span>
                      <button
                          onClick={() => !committed && commitFix(i)}
                          className={`ml-auto text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                              committed
                                  ? 'bg-forest-600 text-white border-forest-600 cursor-default'
                                  : 'border-forest-300 bg-forest-50 text-forest-700 hover:bg-forest-100 cursor-pointer'
                          }`}
                      >
                        {committed ? 'Committed' : 'Commit to this'}
                      </button>
                    </div>
                  </div>
              )
            })}
          </div>

          <button onClick={() => navigate('/')} className="btn-primary w-full mb-8">
            Back to dashboard
          </button>
        </div>

        <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
      `}</style>
      </div>
  )
}