import { useState, useEffect, useRef } from 'react'
import Card from '../common/Card'
import { wearableService } from '../../services/wearableService'
import type { BiometricTelemetry } from '../../types'

interface LiveHeartRateMeterProps {
    telemetry: BiometricTelemetry
}

export default function LiveHeartRateMeter({ telemetry }: LiveHeartRateMeterProps) {
    const [history, setHistory] = useState<number[]>([70, 71, 72, 70, 73, 72, 74, 72])
    const zoneInfo = wearableService.getHeartRateZone(telemetry.heartRate)
    const prevBpmRef = useRef(telemetry.heartRate)

    // Pulse rate in seconds for CSS animation: 60 / BPM
    const pulseDuration = Math.max(0.3, Math.min(1.5, 60 / telemetry.heartRate)).toFixed(2)

    useEffect(() => {
        setHistory((prev) => {
            const next = [...prev, telemetry.heartRate]
            if (next.length > 25) next.shift()
            return next
        })
        prevBpmRef.current = telemetry.heartRate
    }, [telemetry.heartRate])

    // Generate SVG path for real-time ECG waveform
    const minVal = Math.min(...history, 50)
    const maxVal = Math.max(...history, 150)
    const range = Math.max(20, maxVal - minVal)
    const width = 280
    const height = 48

    const points = history.map((val, idx) => {
        const x = (idx / (history.length - 1 || 1)) * width
        const y = height - ((val - minVal) / range) * (height - 12) - 6
        return `${x.toFixed(1)},${y.toFixed(1)}`
    })

    const pathData = points.length > 0 ? `M ${points.join(' L ')}` : ''

    return (
        <Card
            style={{
                position: 'relative',
                overflow: 'hidden',
                background: 'linear-gradient(135deg, rgba(255, 64, 129, 0.08), rgba(0, 212, 255, 0.04))',
                borderColor: 'rgba(255, 64, 129, 0.3)',
                padding: '16px',
            }}
        >
            {/* Top row: Header & Zone Badge */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* Animated Beating Heart */}
                    <div
                        style={{
                            fontSize: 22,
                            display: 'inline-block',
                            animation: `pulse-heart ${pulseDuration}s infinite ease-in-out`,
                            filter: 'drop-shadow(0 0 8px rgba(255, 64, 129, 0.6))',
                        }}
                    >
                        ❤️
                    </div>
                    <div>
                        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.4px' }}>
                            LIVE HEART RATE
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                            Real-time sensor telemetry
                        </div>
                    </div>
                </div>

                <div
                    style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: 20,
                        background: 'rgba(0,0,0,0.4)',
                        border: `1px solid ${zoneInfo.color}`,
                        color: zoneInfo.color,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                    }}
                >
                    ● {zoneInfo.label}
                </div>
            </div>

            {/* Middle: Big Live BPM and Delta */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    marginBottom: 12,
                }}
            >
                <div>
                    <span
                        style={{
                            fontSize: 44,
                            fontWeight: 900,
                            color: '#ffffff',
                            lineHeight: 1,
                            letterSpacing: '-1px',
                        }}
                    >
                        {telemetry.heartRate}
                    </span>
                    <span
                        style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: 'var(--accent-pink)',
                            marginLeft: 6,
                        }}
                    >
                        BPM
                    </span>
                </div>

                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        Resting: <strong style={{ color: '#fff' }}>{telemetry.restingHeartRate || 62} bpm</strong>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--accent-cyan)' }}>
                        HRV: <strong>{telemetry.hrvMs} ms</strong>
                    </div>
                </div>
            </div>

            {/* Real-Time Waveform Graph */}
            <div
                style={{
                    background: 'rgba(0, 0, 0, 0.35)',
                    borderRadius: 8,
                    padding: '8px 10px 4px',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 9,
                        color: 'var(--text-muted)',
                        marginBottom: 4,
                        textTransform: 'uppercase',
                        fontWeight: 700,
                    }}
                >
                    <span>Instant Pulse Wave (ECG/PPG)</span>
                    <span style={{ color: zoneInfo.color }}>{zoneInfo.range}</span>
                </div>
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    style={{ width: '100%', height: 42, overflow: 'visible' }}
                >
                    <defs>
                        <linearGradient id="hr-gradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.3" />
                            <stop offset="70%" stopColor="var(--accent-pink)" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
                        </linearGradient>
                    </defs>
                    {/* Grid line */}
                    <line
                        x1="0"
                        y1={height / 2}
                        x2={width}
                        y2={height / 2}
                        stroke="rgba(255, 255, 255, 0.08)"
                        strokeDasharray="3 3"
                    />
                    <path
                        d={pathData}
                        fill="none"
                        stroke="url(#hr-gradient)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {/* Pulsing leading dot */}
                    {points.length > 0 && (
                        <circle
                            cx={points[points.length - 1].split(',')[0]}
                            cy={points[points.length - 1].split(',')[1]}
                            r="4"
                            fill="var(--accent-pink)"
                            stroke="#fff"
                            strokeWidth="1.5"
                        />
                    )}
                </svg>
            </div>

            <style>{`
                @keyframes pulse-heart {
                    0% { transform: scale(1); }
                    14% { transform: scale(1.22); }
                    28% { transform: scale(1); }
                    42% { transform: scale(1.18); }
                    70% { transform: scale(1); }
                }
            `}</style>
        </Card>
    )
}
