import Card from '../common/Card'
import type { BiometricTelemetry } from '../../types'

interface LiveMetricsGridProps {
    telemetry: BiometricTelemetry
}

export default function LiveMetricsGrid({ telemetry }: LiveMetricsGridProps) {
    const stepTarget = 10000
    const stepPercent = Math.min(100, Math.round((telemetry.steps / stepTarget) * 100))

    return (
        <div className="grid-2" style={{ marginBottom: 15, gap: 10 }}>
            {/* Steps & Target */}
            <Card style={{ margin: 0, textAlign: 'center', padding: '14px 10px', position: 'relative' }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>👣</div>
                <div style={{ fontSize: 19, fontWeight: 900, color: 'var(--accent-green)', letterSpacing: '-0.5px' }}>
                    {telemetry.steps.toLocaleString()}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Steps ({stepPercent}%)
                </div>
                {/* Mini progress bar */}
                <div
                    style={{
                        height: 3,
                        background: 'rgba(255,255,255,0.08)',
                        borderRadius: 2,
                        marginTop: 8,
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            width: `${stepPercent}%`,
                            height: '100%',
                            background: 'var(--accent-green)',
                            borderRadius: 2,
                            transition: 'width 0.4s ease',
                        }}
                    />
                </div>
            </Card>

            {/* Active Calorie Burn */}
            <Card style={{ margin: 0, textAlign: 'center', padding: '14px 10px' }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>🔥</div>
                <div style={{ fontSize: 19, fontWeight: 900, color: 'var(--accent-yellow)', letterSpacing: '-0.5px' }}>
                    {telemetry.activeCalories} <span style={{ fontSize: 11, fontWeight: 700 }}>kcal</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Active Burn
                </div>
                <div style={{ fontSize: 9, color: 'var(--accent-cyan)', marginTop: 6, fontWeight: 600 }}>
                    +35 kcal/hr current pace
                </div>
            </Card>

            {/* HRV & Stress Index */}
            <Card style={{ margin: 0, textAlign: 'center', padding: '14px 10px' }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>🧠</div>
                <div style={{ fontSize: 19, fontWeight: 900, color: 'var(--accent-cyan)', letterSpacing: '-0.5px' }}>
                    {telemetry.hrvMs} <span style={{ fontSize: 11, fontWeight: 700 }}>ms</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    HRV (RMSSD)
                </div>
                <div style={{ fontSize: 9, color: telemetry.hrvMs > 60 ? 'var(--accent-green)' : 'var(--accent-yellow)', marginTop: 6, fontWeight: 700 }}>
                    {telemetry.hrvMs > 60 ? '● High Parasympathetic' : '● Moderate Sympathetic'}
                </div>
            </Card>

            {/* Recovery / Readiness & SpO2 */}
            <Card style={{ margin: 0, textAlign: 'center', padding: '14px 10px' }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>⚡</div>
                <div style={{ fontSize: 19, fontWeight: 900, color: '#00FF88', letterSpacing: '-0.5px' }}>
                    {telemetry.recoveryScore ?? 88}%
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    CNS Readiness
                </div>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 6, fontWeight: 600 }}>
                    SpO2: <strong style={{ color: '#fff' }}>{telemetry.spo2 ?? 99}%</strong> • Resp: <strong style={{ color: '#fff' }}>{telemetry.respiratoryRate ?? 15}</strong>
                </div>
            </Card>
        </div>
    )
}
