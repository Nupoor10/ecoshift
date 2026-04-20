import { useEffect, useRef, useState } from 'react'
import { UK_AVERAGE_KG } from '../data'

const CAT_COLORS = {
    food:      { bg: '#52b352', border: '#2d8f2d' },
    transport: { bg: '#378ADD', border: '#185FA5' },
    home:      { bg: '#BA7517', border: '#854F0B' },
    shopping:  { bg: '#7F77DD', border: '#534AB7' },
}

const CAT_LABELS = {
    food:      'Food & diet',
    transport: 'Transport',
    home:      'Home energy',
    shopping:  'Shopping',
}

export default function FootprintChart({ scores, totalKg, completedCats }) {
    const [view, setView] = useState('donut')
    const chartRef = useRef(null)
    const instanceRef = useRef(null)

    const categories = completedCats.map(id => ({
        id,
        label: CAT_LABELS[id],
        kg: scores[id] || 0,
        color: CAT_COLORS[id].bg,
        border: CAT_COLORS[id].border,
    }))

    useEffect(() => {
        if (!window.Chart) return
        if (instanceRef.current) {
            instanceRef.current.destroy()
            instanceRef.current = null
        }
        if (!chartRef.current || categories.length === 0) return

        const ctx = chartRef.current.getContext('2d')
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
        const textColor = isDark ? '#c2c0b6' : '#3d3d3a'
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'

        if (view === 'donut') {
            instanceRef.current = new window.Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: categories.map(c => c.label),
                    datasets: [{
                        data: categories.map(c => c.kg),
                        backgroundColor: categories.map(c => c.color),
                        borderColor: categories.map(c => c.border),
                        borderWidth: 2,
                        hoverOffset: 6,
                    }],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: ctx => ` ${Math.round(ctx.raw).toLocaleString()} kg CO\u2082/yr (${Math.round((ctx.raw / totalKg) * 100)}%)`,
                            },
                        },
                    },
                },
            })
        }

        if (view === 'bar') {
            const barData = [
                ...categories.map(c => ({ label: c.label, kg: c.kg, color: c.color, border: c.border })),
                { label: 'UK average', kg: UK_AVERAGE_KG, color: '#fca5a5', border: '#f87171' },
            ]
            instanceRef.current = new window.Chart(ctx, {
                type: 'bar',
                data: {
                    labels: barData.map(d => d.label),
                    datasets: [{
                        data: barData.map(d => d.kg),
                        backgroundColor: barData.map(d => d.color),
                        borderColor: barData.map(d => d.border),
                        borderWidth: 1.5,
                        borderRadius: 6,
                    }],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: ctx => ` ${Math.round(ctx.raw).toLocaleString()} kg CO\u2082/yr`,
                            },
                        },
                    },
                    scales: {
                        x: {
                            ticks: { color: textColor, font: { size: 11 }, autoSkip: false, maxRotation: 20 },
                            grid: { display: false },
                            border: { display: false },
                        },
                        y: {
                            ticks: {
                                color: textColor,
                                font: { size: 11 },
                                callback: v => `${(v / 1000).toFixed(1)}t`,
                            },
                            grid: { color: gridColor },
                            border: { display: false },
                        },
                    },
                },
            })
        }

        if (view === 'horizontal') {
            instanceRef.current = new window.Chart(ctx, {
                type: 'bar',
                data: {
                    labels: categories.map(c => c.label),
                    datasets: [{
                        data: categories.map(c => c.kg),
                        backgroundColor: categories.map(c => c.color),
                        borderColor: categories.map(c => c.border),
                        borderWidth: 1.5,
                        borderRadius: 4,
                    }],
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: ctx => ` ${Math.round(ctx.raw).toLocaleString()} kg CO\u2082/yr`,
                            },
                        },
                    },
                    scales: {
                        x: {
                            ticks: {
                                color: textColor,
                                font: { size: 11 },
                                callback: v => `${Math.round(v / 100) * 100}`,
                            },
                            grid: { color: gridColor },
                            border: { display: false },
                        },
                        y: {
                            ticks: { color: textColor, font: { size: 11 } },
                            grid: { display: false },
                            border: { display: false },
                        },
                    },
                },
            })
        }

        return () => {
            if (instanceRef.current) {
                instanceRef.current.destroy()
                instanceRef.current = null
            }
        }
    }, [view, scores, completedCats])

    if (categories.length === 0) return null

    const chartHeight = view === 'horizontal'
        ? Math.max(180, categories.length * 52 + 40)
        : 240

    return (
        <div
            style={{
                background: 'var(--color-background-primary)',
                border: '0.5px solid var(--color-border-tertiary)',
                borderRadius: '16px',
                padding: '2.5rem',
            }}
        >
            {/* Toggle buttons */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '1rem', flexWrap: 'wrap' }}>
                {[
                    { id: 'donut',      label: 'Donut' },
                    { id: 'bar',        label: 'vs UK avg' },
                    { id: 'horizontal', label: 'By category' },
                ].map(v => (
                    <button
                        key={v.id}
                        onClick={() => setView(v.id)}
                        style={{
                            fontSize: '12px',
                            fontWeight: 500,
                            padding: '4px 12px',
                            borderRadius: '99px',
                            border: view === v.id ? 'none' : '0.5px solid var(--color-border-secondary)',
                            background: view === v.id ? '#2d8f2d' : 'transparent',
                            color: view === v.id ? '#fff' : 'var(--color-text-secondary)',
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                    >
                        {v.label}
                    </button>
                ))}
            </div>

            {/* Donut centre label */}
            {view === 'donut' && (
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'relative', height: `${chartHeight}px` }}>
                        <canvas
                            ref={chartRef}
                            role="img"
                            aria-label={`Donut chart showing carbon footprint split: ${categories.map(c => `${c.label} ${Math.round(c.kg)} kg`).join(', ')}`}
                        >
                            {categories.map(c => `${c.label}: ${Math.round(c.kg)} kg`).join(', ')}
                        </canvas>
                    </div>
                    {/* Centre text overlay */}
                    <div style={{
                        position: 'absolute',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%, -50%)',
                        textAlign: 'center',
                        pointerEvents: 'none',
                    }}>
                        <div style={{ fontSize: '22px', fontWeight: 600, color: 'var(--color-text-primary)', lineHeight: 1 }}>
                            {(totalKg / 1000).toFixed(1)}t
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                            CO&#x2082;/yr
                        </div>
                    </div>
                </div>
            )}

            {/* Other chart views */}
            {view !== 'donut' && (
                <div style={{ position: 'relative', height: `${chartHeight}px` }}>
                    <canvas
                        ref={chartRef}
                        role="img"
                        aria-label={
                            view === 'bar'
                                ? `Bar chart comparing your footprint categories to UK average of 10,000 kg`
                                : `Horizontal bar chart of footprint by category`
                        }
                    >
                        {categories.map(c => `${c.label}: ${Math.round(c.kg)} kg`).join(', ')}
                    </canvas>
                </div>
            )}

            {/* Custom legend */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                marginTop: '1rem',
            }}>
                {categories.map(c => (
                    <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <div style={{
                            width: '10px', height: '10px',
                            borderRadius: '2px',
                            background: c.color,
                            flexShrink: 0,
                        }} />
                        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
              {c.label} — {Math.round(c.kg).toLocaleString()} kg
            </span>
                    </div>
                ))}
                {view === 'bar' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#fca5a5', flexShrink: 0 }} />
                        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
              UK average — {UK_AVERAGE_KG.toLocaleString()} kg
            </span>
                    </div>
                )}
            </div>

            {/* Chart.js loader — idempotent */}
            <script
                src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"
                onLoad={() => {
                    // Re-trigger effect after Chart.js loads
                    if (instanceRef.current) return
                    setView(v => v)
                }}
            />
        </div>
    )
}