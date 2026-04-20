import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { VOUCHERS, BADGES } from '../data'

export default function RewardsPage() {
    const { state } = useApp()
    const { points, completedCats, committed, savedKg, totalKg, streak } = state
    const [claimed, setClaimed] = useState({})

    const stateForBadges = {
        completedCats: new Set(completedCats),
        committed,
        savedKg,
        totalKg,
        streak,
    }

    const nextVoucher = VOUCHERS.find(v => v.pts > points)
    const prevThreshold = VOUCHERS.filter(v => v.pts <= points).slice(-1)[0]?.pts || 0
    const nextThreshold = nextVoucher?.pts || VOUCHERS[VOUCHERS.length - 1].pts
    const barPct = Math.min(100, Math.round(
        ((points - prevThreshold) / (nextThreshold - prevThreshold)) * 100
    ))

    function handleClaim(voucher) {
        if (points < voucher.pts) return
        setClaimed(c => ({ ...c, [voucher.id]: true }))
    }

    const earnItems = [
        { label: 'Complete a category', pts: '+100' },
        { label: 'Commit to a change', pts: '+50' },
        { label: 'Daily check-in', pts: '+10' },
    ]

    return (
        <div className="animate-fade-in">

            {/* ── Page header ───────────────────────────────── */}
            <div className="mb-8">
                <h1 className="font-display text-4xl text-stone-900 mb-2">Rewards</h1>
                <p className="text-stone-500 text-base">
                    Earn points by completing your audit, committing to changes, and checking in daily.
                </p>
            </div>

            {/* ── Points hero ───────────────────────────────── */}
            <div
                className="rounded-2xl p-6 border mb-6"
                style={{ background: '#f0faf0', borderColor: '#b8e4b8' }}
            >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">

                    {/* Big points number */}
                    <div>
                        <p className="label mb-2">Your points</p>
                        <p className="font-display text-6xl text-forest-700">{points}</p>
                        <p className="text-sm text-forest-600 font-medium mt-2">
                            {nextVoucher
                                ? `${nextVoucher.pts - points} pts to next reward`
                                : 'All rewards unlocked!'}
                        </p>
                    </div>

                    {/* Progress bar + next reward */}
                    <div className="lg:col-span-2">
                        <div className="flex justify-between text-xs text-stone-500 mb-2">
                            <span>{prevThreshold} pts</span>
                            <span>{nextThreshold} pts</span>
                        </div>
                        <div className="h-3 bg-forest-100 rounded-full overflow-hidden mb-3">
                            <div
                                className="h-full bg-forest-500 rounded-full progress-fill"
                                style={{ width: `${barPct}%` }}
                            />
                        </div>
                        {nextVoucher && (
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-lg flex-shrink-0 border"
                                    style={{ background: nextVoucher.color, borderColor: nextVoucher.border }}
                                >
                                    {nextVoucher.icon}
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-stone-700">Next reward: {nextVoucher.name}</p>
                                    <p className="text-xs text-stone-400">{nextVoucher.desc}</p>
                                </div>
                            </div>
                        )}
                    </div>

                </div>
            </div>

            {/* ── How to earn ───────────────────────────────── */}
            <div className="grid grid-cols-3 gap-3 mb-8">
                {earnItems.map(item => (
                    <div
                        key={item.label}
                        className="card-pad text-center"
                    >
                        <p className="text-2xl font-bold text-forest-600 mb-1">{item.pts}</p>
                        <p className="text-xs text-stone-500 leading-tight">{item.label}</p>
                    </div>
                ))}
            </div>

            {/* ── Two-column grid ───────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* ── LEFT — badges ─────────────────────────────── */}
                <div>
                    <p className="label mb-4">Badges</p>
                    <div className="grid grid-cols-3 gap-3">
                        {BADGES.map(badge => {
                            const earned = badge.check(stateForBadges)
                            return (
                                <div
                                    key={badge.id}
                                    className={`rounded-2xl p-4 text-center border transition-all ${
                                        earned
                                            ? 'bg-amber-50 border-amber-200'
                                            : 'bg-stone-50 border-stone-100 opacity-50'
                                    }`}
                                >
                                    <div className="text-3xl mb-2">{badge.icon}</div>
                                    <p className={`text-xs font-semibold leading-tight ${
                                        earned ? 'text-amber-800' : 'text-stone-400'
                                    }`}>
                                        {badge.label}
                                    </p>
                                    {!earned && (
                                        <p className="text-[10px] text-stone-400 mt-1 leading-tight">
                                            {badge.desc}
                                        </p>
                                    )}
                                    {earned && (
                                        <p className="text-[10px] text-amber-600 mt-1 font-medium">
                                            Earned
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    {/* Stats summary */}
                    <div className="card-pad mt-4">
                        <p className="label mb-3">Your progress</p>
                        <div className="flex flex-col gap-2">
                            {[
                                {
                                    label: 'Categories completed',
                                    value: `${completedCats.length} / 4`,
                                    color: '#87cf87',
                                    pct: (completedCats.length / 4) * 100,
                                },
                                {
                                    label: 'Changes committed',
                                    value: committed.length,
                                    color: '#93c5fd',
                                    pct: Math.min(100, (committed.length / 8) * 100),
                                },
                                {
                                    label: 'CO\u2082 saving pledged',
                                    value: `${savedKg} kg/yr`,
                                    color: '#fcd34d',
                                    pct: Math.min(100, (savedKg / 2000) * 100),
                                },
                            ].map(item => (
                                <div key={item.label} className="flex items-center gap-3">
                  <span className="text-xs text-stone-500 w-36 flex-shrink-0">
                    {item.label}
                  </span>
                                    <div className="flex-1 h-2 bg-stone-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full progress-fill"
                                            style={{ width: `${Math.round(item.pct)}%`, background: item.color }}
                                        />
                                    </div>
                                    <span className="text-xs font-medium text-stone-700 w-16 text-right flex-shrink-0">
                    {item.value}
                  </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── RIGHT — vouchers ──────────────────────────── */}
                <div>
                    <p className="label mb-4">Vouchers from whole-food brands</p>
                    <div className="flex flex-col gap-3">
                        {VOUCHERS.map(voucher => {
                            const unlocked = points >= voucher.pts
                            const isClaimed = claimed[voucher.id]
                            return (
                                <div
                                    key={voucher.id}
                                    className={`card-pad flex items-center gap-4 transition-all ${
                                        !unlocked ? 'opacity-60' : ''
                                    }`}
                                >
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 border"
                                        style={{ background: voucher.color, borderColor: voucher.border }}
                                    >
                                        {voucher.icon}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-stone-800">{voucher.name}</p>
                                        <p className="text-xs text-stone-500 truncate">{voucher.desc}</p>
                                        <p className="text-xs text-stone-400 mt-0.5">{voucher.pts} pts required</p>
                                    </div>
                                    {isClaimed ? (
                                        <span className="text-xs font-medium text-forest-600 bg-forest-50 border border-forest-200 px-3 py-1.5 rounded-lg flex-shrink-0">
                      Claimed
                    </span>
                                    ) : unlocked ? (
                                        <button
                                            onClick={() => handleClaim(voucher)}
                                            className="text-xs font-medium text-white bg-forest-600 hover:bg-forest-700 px-4 py-2 rounded-lg flex-shrink-0 cursor-pointer transition-colors"
                                        >
                                            Claim
                                        </button>
                                    ) : (
                                        <span className="text-xs font-medium text-stone-400 bg-stone-100 px-3 py-1.5 rounded-lg flex-shrink-0 whitespace-nowrap">
                      {voucher.pts} pts
                    </span>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    {/* Footer note */}
                    <p className="text-xs text-stone-400 mt-4 leading-relaxed">
                        Claimed vouchers generate a unique code sent to your email. Partner brands donate a portion of each redemption to reforestation projects.
                    </p>
                </div>

            </div>
        </div>
    )
}