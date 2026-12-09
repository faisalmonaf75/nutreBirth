import React from 'react'
import ViewHeader from '../../components/common/ViewHeader'
import { getAllTracks, recommendProtocolFromIntake } from '../../services/protocolEngine'
import type { IntakeDiagnostics, TrackId } from '../../types'

interface ProgramSelectProps {
    intake?: IntakeDiagnostics
    onBack: () => void
    onSelectProgram: (trackId: TrackId) => void
}

export default function ProgramSelect({ intake, onBack, onSelectProgram }: ProgramSelectProps) {
    const tracks = getAllTracks()
    const recommendation = recommendProtocolFromIntake(intake)
    const recommendedTrack = tracks.find((t) => t.id === recommendation.trackId) || tracks[0]

    return (
        <div className="view-container no-nav">
            <ViewHeader title="Select Protocol" onBack={onBack} />
            <div className="content">
                {/* Highlighted Recommendation for Confused / Undecided Users */}
                <div
                    style={{
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 20,
                        border: '1.5px solid var(--accent-gold, #c9a227)',
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(201, 162, 39, 0.08))',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                            marginBottom: 10,
                        }}
                    >
                        <span
                            style={{
                                fontSize: 10,
                                fontWeight: 800,
                                letterSpacing: 0.7,
                                textTransform: 'uppercase',
                                padding: '4px 8px',
                                borderRadius: 999,
                                background: 'var(--accent-gold, #c9a227)',
                                color: '#fff',
                            }}
                        >
                            ★ Recommended For You
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
                            {recommendation.headline}
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                        <div
                            className="program-icon"
                            style={{
                                background: recommendedTrack.bgAccent,
                                color: recommendedTrack.badgeColor,
                                flexShrink: 0,
                            }}
                        >
                            {recommendedTrack.icon}
                        </div>
                        <div className="program-info">
                            <h3 style={{ margin: 0 }}>{recommendedTrack.title}</h3>
                            <p style={{ margin: '2px 0 0' }}>{recommendedTrack.subtitle}</p>
                        </div>
                    </div>

                    <p style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--text-primary)', margin: '0 0 12px' }}>
                        {recommendation.reason}
                    </p>

                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => onSelectProgram(recommendedTrack.id)}
                        style={{ width: '100%' }}
                    >
                        Start Recommended Protocol →
                    </button>
                </div>

                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12 }}>
                    Confused about which to pick? Go with the recommended protocol above, or choose any track below:
                </p>

                {tracks.map((track) => {
                    const isRecommended = track.id === recommendedTrack.id
                    return (
                        <div
                            key={track.id}
                            className="program-card"
                            style={
                                isRecommended
                                    ? { border: '1.5px solid var(--accent-gold, #c9a227)' }
                                    : undefined
                            }
                            onClick={() => onSelectProgram(track.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    onSelectProgram(track.id)
                                }
                            }}
                        >
                            <div
                                className="program-icon"
                                style={{
                                    background: track.bgAccent,
                                    color: track.badgeColor,
                                }}
                            >
                                {track.icon}
                            </div>
                            <div className="program-info" style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                    <h3 style={{ margin: 0 }}>{track.title}</h3>
                                    {isRecommended && (
                                        <span
                                            style={{
                                                fontSize: 10,
                                                fontWeight: 700,
                                                padding: '2px 7px',
                                                borderRadius: 999,
                                                background: 'rgba(201, 162, 39, 0.16)',
                                                color: '#9a7812',
                                            }}
                                        >
                                            Recommended
                                        </span>
                                    )}
                                </div>
                                <p>{track.subtitle}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
