import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data'

export default function AuditPage() {
  const { catId } = useParams()
  const navigate = useNavigate()
  const { state, dispatch } = useApp()

  const cat = CATEGORIES.find(c => c.id === catId)
  if (!cat) { navigate('/categories'); return null }

  const [step, setStep] = useState(0)
  const answers = state.answers[catId] || {}
  const question = cat.questions[step]
  const selected = answers[step]
  const isLast = step === cat.questions.length - 1

  function selectOption(idx) {
    dispatch({ type: 'SET_ANSWER', catId, step, value: idx })
  }

  function handleNext() {
    if (selected === undefined) return
    if (!isLast) {
      setStep(s => s + 1)
      return
    }
    // Calculate score across all steps
    const score = cat.questions.reduce((total, q, i) => {
      const ans = i === step ? selected : (answers[i] ?? 0)
      return total + (q.co2[ans] ?? 0)
    }, 0)
    dispatch({ type: 'COMPLETE_CATEGORY', catId, score })
    navigate(`/result/${catId}`)
  }

  function handleBack() {
    if (step === 0) navigate('/categories')
    else setStep(s => s - 1)
  }

  return (
      <div className="min-h-screen bg-stone-50">
        <div className="max-w-2xl mx-auto px-8 flex flex-col min-h-screen">

        {/* Header */}
        <div className="px-4 pt-5 pb-3">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={handleBack} className="btn-ghost text-sm px-3 py-1.5">
              ← Back
            </button>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-lg">{cat.icon}</span>
              <span className="font-medium text-stone-700 text-sm">{cat.name}</span>
              <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: cat.color.bg, color: cat.color.text, border: `1px solid ${cat.color.border}` }}
              >
              {step + 1} / {cat.questions.length}
            </span>
            </div>
          </div>

          {/* Step progress */}
          <div className="flex gap-1.5">
            {cat.questions.map((_, i) => (
                <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                        i < step ? 'bg-forest-400' : i === step ? 'bg-forest-600' : 'bg-stone-200'
                    }`}
                />
            ))}
          </div>
        </div>

        {/* Question */}
        <div className="flex-1 px-4 pt-4 animate-fade-up">
          <h2 className="font-display text-2xl text-stone-900 mb-2 leading-tight">
            {question.q}
          </h2>
          {question.hint && (
              <p className="text-xs text-stone-400 mb-5 leading-relaxed">{question.hint}</p>
          )}

          <div className="flex flex-col gap-2">
            {question.opts.map((opt, i) => (
                <button
                    key={i}
                    onClick={() => selectOption(i)}
                    className={`q-option w-full text-left ${selected === i ? 'selected' : ''}`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                      selected === i ? 'border-forest-500 bg-forest-500' : 'border-stone-300'
                  }`}>
                    {selected === i && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-sm">{opt}</span>
                </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 pb-8 pt-5">
          <button
              onClick={handleNext}
              disabled={selected === undefined}
              className="btn-primary w-full py-3 text-base"
          >
            {isLast ? 'Finish & see progress →' : 'Continue →'}
          </button>
        </div>
        </div>
      </div>
  )
}