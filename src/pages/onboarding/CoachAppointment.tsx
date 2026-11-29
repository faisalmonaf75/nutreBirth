import React, { useState, useMemo } from 'react'
import ViewHeader from '../../components/common/ViewHeader'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import {
    loadSpecialists,
    DEFAULT_TIME_SLOTS,
    getUpcomingDates,
    type BookingServiceOption,
} from '../../services/bookingService'

interface CoachAppointmentProps {
    onBack: () => void
    onComplete: (selectedCoach: BookingServiceOption, kickoffDateIso: string, kickoffDateLabel: string, kickoffSlot: string) => void
}

export default function CoachAppointment({ onBack, onComplete }: CoachAppointmentProps) {
    const coaches = useMemo(() => {
        const list = loadSpecialists().filter((s) => s.type === 'coach')
        return list.length > 0 ? list : loadSpecialists().slice(0, 1)
    }, [])

    const dates = useMemo(() => getUpcomingDates(4), [])
    const [selectedCoachId, setSelectedCoachId] = useState<string>(coaches[0]?.id || 'spec_coach_1')
    const [selectedDateIso, setSelectedDateIso] = useState<string>(dates[0].iso)
    const [selectedSlot, setSelectedSlot] = useState<string>('04:00 PM')

    const selectedCoach = coaches.find((c) => c.id === selectedCoachId) || coaches[0]
    const selectedDateObj = dates.find((d) => d.iso === selectedDateIso) || dates[0]

    const initials = (name: string) =>
        name
            .replace(/^Coach\s+/i, '')
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()

    return (
        <div className="view-container no-nav">
            <ViewHeader title="Choose Your Coach" onBack={onBack} />
            <div className="content">
                <div style={{ textAlign: 'center', marginBottom: 18 }}>
                    <div style={{ fontSize: 44, marginBottom: 8 }}>🤝</div>
                    <h2 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800 }}>
                        Select Your Dedicated Coach
                    </h2>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
                        Your chosen coach will automatically receive your 19-question intake, Mifflin–St Jeor plan, and meal logs in their Coach Portal.
                    </p>
                </div>

                {/* Dynamic Coach Cards from Directory */}
                <div className="section-title" style={{ marginTop: 0 }}>
                    Available Coaches ({coaches.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                    {coaches.map((coach) => {
                        const isSelected = coach.id === selectedCoach?.id
                        return (
                            <Card
                                key={coach.id}
                                onClick={() => setSelectedCoachId(coach.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 14,
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    marginBottom: 0,
                                    borderColor: isSelected ? 'var(--accent-green)' : '#cbd5e1',
                                    background: isSelected ? '#ecfdf5' : '#ffffff',
                                    boxShadow: isSelected ? '0 0 0 1px var(--accent-green)' : undefined,
                                }}
                            >
                                <div
                                    style={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: '50%',
                                        background: isSelected ? 'linear-gradient(135deg, var(--accent-green), var(--accent-blue))' : '#eff6ff',
                                        border: '2px solid var(--accent-blue)',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        fontSize: 17,
                                        fontWeight: 800,
                                        color: isSelected ? '#ffffff' : 'var(--accent-blue)',
                                        flexShrink: 0,
                                    }}
                                >
                                    {initials(coach.specialist)}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>
                                            {coach.specialist}
                                        </h3>
                                        <span style={{ fontSize: 14, color: isSelected ? 'var(--accent-green)' : '#94a3b8', fontWeight: 900 }}>
                                            {isSelected ? '✓' : '○'}
                                        </span>
                                    </div>
                                    <p style={{ margin: '2px 0', fontSize: 11, color: 'var(--accent-green)', fontWeight: 700 }}>
                                        {coach.credentials}
                                    </p>
                                    <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                                        {coach.bio || coach.description}
                                    </p>
                                </div>
                            </Card>
                        )
                    })}
                </div>

                {/* Kickoff Slot Picker */}
                <div className="section-title">Book Kickoff Call Slot</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 10 }}>
                    {dates.map((d) => {
                        const active = selectedDateIso === d.iso
                        return (
                            <button
                                key={d.iso}
                                type="button"
                                onClick={() => setSelectedDateIso(d.iso)}
                                style={{
                                    padding: '8px 4px',
                                    borderRadius: 10,
                                    border: active ? '1.5px solid var(--accent-green)' : '1px solid #cbd5e1',
                                    background: active ? 'var(--accent-green)' : '#ffffff',
                                    color: active ? '#fff' : 'var(--text-main)',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                {d.shortDay} {d.dayNum}
                            </button>
                        )
                    })}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 22 }}>
                    {DEFAULT_TIME_SLOTS.map((slot) => {
                        const active = selectedSlot === slot
                        return (
                            <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedSlot(slot)}
                                style={{
                                    padding: '8px 4px',
                                    borderRadius: 8,
                                    border: active ? '1.5px solid var(--accent-blue)' : '1px solid #cbd5e1',
                                    background: active ? '#eff6ff' : '#ffffff',
                                    color: active ? 'var(--accent-blue)' : 'var(--text-main)',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                {slot}
                            </button>
                        )
                    })}
                </div>

                <Button
                    onClick={() =>
                        selectedCoach &&
                        onComplete(selectedCoach, selectedDateObj.iso, selectedDateObj.label, selectedSlot)
                    }
                >
                    Confirm {selectedCoach?.specialist || 'Coach'} &amp; Enter Hub →
                </Button>
            </div>
        </div>
    )
}
