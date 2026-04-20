export default function CategoryTile({ cat, done, score, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl p-4 border transition-all hover:scale-[1.02] active:scale-95 ${
        done
          ? 'border-forest-300 bg-forest-50'
          : 'border-stone-200 bg-white hover:border-stone-300'
      }`}
    >
      <div className="text-2xl mb-2">{cat.icon}</div>
      <p className="text-sm font-semibold text-stone-800 leading-tight mb-1">{cat.name}</p>
      {done && score !== undefined ? (
        <p className="text-xs text-forest-600 font-medium">
          {Math.round(score / 100) * 100} kg CO₂/yr ✓
        </p>
      ) : (
        <p className="text-xs text-stone-400">{cat.questions.length} questions</p>
      )}
    </button>
  )
}
