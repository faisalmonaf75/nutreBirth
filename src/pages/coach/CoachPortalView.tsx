import React, { useState, useMemo } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import BrandLogo from '../../components/common/BrandLogo'
import BookingPortalView from '../mobile/BookingPortalView'
import TestimonialsSection from '../../components/website/TestimonialsSection'
import { db } from '../../db'
import {
    buildCoachClientRoster,
    loadCoachOverrides,
    saveCoachOverride,
    postCoachReplyToChat,
    addCustomCoachClient,
    type CoachClientProfile,
    type CoachClientOverride,
} from '../../services/coachPortalService'
import {
    loadAppointments,
    cancelAppointment,
    rescheduleAppointment,
    loadSpecialists,
    DEFAULT_TIME_SLOTS,
    getUpcomingDates,
    type Appointment,
} from '../../services/bookingService'
import { wearableService } from '../../services/wearableService'
import { generate7DayExerciseProgram } from '../../services/exercisePlanEngine'
import type { HealthCondition } from '../../services/clinicalPlanEngine'
import type { IntakeDiagnostics } from '../../types'

interface CoachPortalViewProps {
    localIntake: IntakeDiagnostics
    isOwner?: boolean
    userEmail?: string
    onSwitchToClient: () => void
    onSignOut: () => void
}

type CoachTab = 'clients' | 'meals' | 'schedule' | 'testimonials' | 'manage'

function CoachTabIcon({ id, active }: { id: CoachTab; active: boolean }) {
    const sw = active ? 2.2 : 1.8
    switch (id) {
        case 'clients':
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            )
        case 'meals':
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
            )
        case 'schedule':
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="3" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
            )
        case 'testimonials':
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
            )
        case 'manage':
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.72 0-1.25.4-1.51 1z" />
                </svg>
            )
    }
}

export default function CoachPortalView({
    localIntake,
    isOwner = false,
    userEmail,
    onSwitchToClient,
    onSignOut,
}: CoachPortalViewProps) {
    const [activeTab, setActiveTab] = useState<CoachTab>('clients')
    const [rosterVersion, setRosterVersion] = useState(0)
    const coachesList = useMemo(() => loadSpecialists().filter((s) => s.type === 'coach'), [rosterVersion, activeTab])
    const [activeCoachId, setActiveCoachId] = useState<string>(coachesList[0]?.id || 'spec_coach_1')
    const activeCoach = coachesList.find((c) => c.id === activeCoachId) || coachesList[0]
    const [rosterFilterMode, setRosterFilterMode] = useState<'all' | 'mine'>('all')
    const liveTelemetry = wearableService.getLatestTelemetry()

    const roster = useMemo(() => buildCoachClientRoster(localIntake), [localIntake, rosterVersion])
    const [clientSearch, setClientSearch] = useState('')
    const [overrides, setOverrides] = useState<Record<string, CoachClientOverride>>(() => loadCoachOverrides())
    const [selectedClient, setSelectedClient] = useState<CoachClientProfile | null>(null)
    const [inspectorTab, setInspectorTab] = useState<'macros' | 'meals' | 'exercise' | 'intake'>('macros')

    // Add New Client Modal
    const [showAddClient, setShowAddClient] = useState(false)
    const [newClient, setNewClient] = useState({
        name: '',
        email: '',
        age: 30,
        sex: 'Male' as 'Male' | 'Female',
        weightKg: 75,
        heightCm: 175,
        activityLevel: 'Moderately Active (Moderate exercise 3-5 days/week)',
        dietaryPreference: 'omnivore' as 'omnivore' | 'vegetarian' | 'vegan',
        primaryGoal: 'lose_fat' as 'lose_fat' | 'build_muscle' | 'maintain' | 'recomp',
        healthConditions: [] as HealthCondition[],
    })

    // Override modal form
    const [overrideCal, setOverrideCal] = useState<string>('')
    const [overrideProtein, setOverrideProtein] = useState<string>('')
    const [overrideCarbs, setOverrideCarbs] = useState<string>('')
    const [overrideFat, setOverrideFat] = useState<string>('')
    const [coachNote, setCoachNote] = useState<string>('')
    const [toastMsg, setToastMsg] = useState<string>('')

    // Coach chat reply & Schedule state
    const [replyText, setReplyText] = useState<string>('')
    const [appointments, setAppointments] = useState<Appointment[]>(() => loadAppointments())
    const [activeCallApt, setActiveCallApt] = useState<Appointment | null>(null)
    const [reschedApt, setReschedApt] = useState<Appointment | null>(null)
    const dates = useMemo(() => getUpcomingDates(7), [])
    const [reschedDateIso, setReschedDateIso] = useState(dates[0].iso)
    const [reschedSlot, setReschedSlot] = useState(DEFAULT_TIME_SLOTS[0])

    // Load today's client chat messages for Meal Logs review
    const todayChatKey = `nutrebirth_chat_log_${new Date().toISOString().slice(0, 10)}`
    const [chatMessages, setChatMessages] = useState<any[]>(() => {
        try {
            const raw = localStorage.getItem(todayChatKey)
            return raw ? JSON.parse(raw) : []
        } catch {
            return []
        }
    })

    const loggedMeals = chatMessages.filter((m) => m.sender === 'ai' && m.parsedMeal?.items?.length > 0)
    const userMealPhotos = chatMessages.filter((m) => m.sender === 'user' && m.imageUrl)
    const confirmedAppointments = appointments.filter((a) => a.status === 'confirmed')

    const filteredRoster = roster.filter((c) => {
        if (rosterFilterMode === 'mine' && activeCoach) {
            const matchesCoach =
                c.assignedCoachId === activeCoach.id ||
                (c.assignedCoachName && c.assignedCoachName.toLowerCase() === activeCoach.specialist.toLowerCase())
            if (!matchesCoach) return false
        }
        const q = clientSearch.toLowerCase().trim()
        if (!q) return true
        return (
            c.name.toLowerCase().includes(q) ||
            c.plan.clientSummary.goalLabel.toLowerCase().includes(q) ||
            c.plan.clientSummary.activeConditions.some((cond) => cond.includes(q)) ||
            (c.assignedCoachName && c.assignedCoachName.toLowerCase().includes(q))
        )
    })

    const openClientInspect = (client: CoachClientProfile) => {
        const existing = overrides[client.id]
        const mt = client.plan.clientSummary.macroTargets
        setSelectedClient(client)
        setInspectorTab('macros')
        setOverrideCal(String(existing?.customCalories ?? mt.calories))
        setOverrideProtein(String(existing?.customProteinG ?? mt.proteinG))
        setOverrideCarbs(String(existing?.customCarbsG ?? mt.carbsG))
        setOverrideFat(String(existing?.customFatG ?? mt.fatG))
        setCoachNote(existing?.coachNote ?? '')
    }

    const handleSaveOverride = (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedClient) return
        const cal = Number(overrideCal) || selectedClient.plan.clientSummary.dailyTargetCalories
        const pro = Number(overrideProtein) || selectedClient.plan.clientSummary.macroTargets.proteinG
        const carb = Number(overrideCarbs) || selectedClient.plan.clientSummary.macroTargets.carbsG
        const fat = Number(overrideFat) || selectedClient.plan.clientSummary.macroTargets.fatG

        const updated = saveCoachOverride({
            clientId: selectedClient.id,
            customCalories: cal,
            customProteinG: pro,
            customCarbsG: carb,
            customFatG: fat,
            coachNote: coachNote.trim(),
            approved: true,
            updatedAt: new Date().toISOString(),
        })
        setOverrides(updated)

        if (selectedClient.isLiveLocalClient) {
            db.profile.update('local', { calorieTarget: cal, proteinTargetG: pro }).catch(() => {})
        }

        setToastMsg(`✓ Approved & synced ${cal} kcal / ${pro}g P for ${selectedClient.name}.`)
        setSelectedClient(null)
        setTimeout(() => setToastMsg(''), 4000)
    }

    const handleCreateClient = (e: React.FormEvent) => {
        e.preventDefault()
        if (!newClient.name.trim()) return
        addCustomCoachClient({
            ...newClient,
            allergies: ['None'],
        })
        setRosterVersion((v) => v + 1)
        setToastMsg(`✓ Added ${newClient.name} with Mifflin–St Jeor clinical plan.`)
        setShowAddClient(false)
        setNewClient({
            name: '',
            email: '',
            age: 30,
            sex: 'Male',
            weightKg: 75,
            heightCm: 175,
            activityLevel: 'Moderately Active (Moderate exercise 3-5 days/week)',
            dietaryPreference: 'omnivore',
            primaryGoal: 'lose_fat',
            healthConditions: [],
        })
        setTimeout(() => setToastMsg(''), 4000)
    }

    const handleSendCoachReply = (textToSend: string) => {
        if (!textToSend.trim()) return
        if (postCoachReplyToChat(textToSend, activeCoach?.specialist || 'Coach Arjun Mehta')) {
            try {
                const raw = localStorage.getItem(todayChatKey)
                setChatMessages(raw ? JSON.parse(raw) : [])
            } catch {
                // ignore
            }
            setReplyText('')
            setToastMsg('✓ Reply posted directly to client Chat!')
            setTimeout(() => setToastMsg(''), 3500)
        }
    }

    const handleConfirmReschedule = (e: React.FormEvent) => {
        e.preventDefault()
        if (!reschedApt) return
        const dateObj = dates.find((d) => d.iso === reschedDateIso) || { iso: reschedDateIso, label: reschedDateIso }
        const res = rescheduleAppointment(reschedApt.id, dateObj.iso, dateObj.label, reschedSlot)
        if (res.ok) {
            setAppointments(loadAppointments())
            setToastMsg(`✓ Rescheduled ${reschedApt.confirmationCode} to ${dateObj.label} at ${reschedSlot}.`)
            setReschedApt(null)
            setTimeout(() => setToastMsg(''), 4000)
        }
    }

    return (
        <div className="view-container" style={{ paddingBottom: 88 }}>
            <header className="header">
                <div className="header-left">
                    <BrandLogo size={36} />
                    <div>
                        <h1 style={{ fontSize: 18 }}>{activeCoach?.specialist || 'Coach Arjun Portal'}</h1>
                        <span style={{ fontSize: 10, color: 'var(--accent-green)', fontWeight: 800, textTransform: 'uppercase' }}>
                            🩺 Clinical &amp; Athletic Coach End
                        </span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                    <button
                        type="button"
                        onClick={onSwitchToClient}
                        style={{
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                            color: 'var(--accent-blue)',
                            borderRadius: 8,
                            padding: '5px 8px',
                            fontSize: 10,
                            fontWeight: 800,
                            cursor: 'pointer',
                        }}
                    >
                        ⇄ Client
                    </button>
                    <button
                        type="button"
                        onClick={onSignOut}
                        style={{
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#dc2626',
                            borderRadius: 8,
                            padding: '5px 8px',
                            fontSize: 10,
                            fontWeight: 800,
                            cursor: 'pointer',
                        }}
                    >
                        Exit
                    </button>
                </div>
            </header>

            <div className="content">
                {toastMsg && (
                    <div
                        style={{
                            background: '#ecfdf5',
                            border: '1.5px solid var(--accent-green)',
                            borderRadius: 12,
                            padding: '10px 12px',
                            marginBottom: 14,
                            fontSize: 12,
                            fontWeight: 700,
                            color: 'var(--accent-green)',
                        }}
                    >
                        {toastMsg}
                    </div>
                )}

                {/* ================================================================= */}
                {/* TAB 1: CLIENT ROSTER */}
                {/* ================================================================= */}
                {activeTab === 'clients' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <div className="section-title" style={{ margin: 0 }}>
                                Active Client Roster ({filteredRoster.length})
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAddClient(true)}
                                style={{
                                    background: 'linear-gradient(90deg, var(--accent-green), var(--accent-blue))',
                                    border: 'none',
                                    color: '#fff',
                                    borderRadius: 8,
                                    padding: '6px 10px',
                                    fontSize: 10,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                }}
                            >
                                + Add Client
                            </button>
                        </div>

                        {/* Active Coach Identity Switcher + Assigned Filter */}
                        <div style={{ display: 'flex', gap: 6, marginBottom: 10, alignItems: 'center' }}>
                            <select
                                className="styled-select"
                                value={activeCoachId}
                                onChange={(e) => setActiveCoachId(e.target.value)}
                                style={{ flex: 1, padding: '8px 10px', fontSize: 11, fontWeight: 700 }}
                                aria-label="Active Coach Account"
                            >
                                {coachesList.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        Logged in as: {c.specialist}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={() => setRosterFilterMode(rosterFilterMode === 'all' ? 'mine' : 'all')}
                                style={{
                                    padding: '8px 10px',
                                    borderRadius: 10,
                                    border: rosterFilterMode === 'mine' ? '1.5px solid var(--accent-green)' : '1px solid #cbd5e1',
                                    background: rosterFilterMode === 'mine' ? '#ecfdf5' : '#ffffff',
                                    color: rosterFilterMode === 'mine' ? 'var(--accent-green)' : 'var(--text-muted)',
                                    fontSize: 10,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {rosterFilterMode === 'mine' ? '✓ Assigned to Me' : 'All Clients'}
                            </button>
                        </div>

                        <input
                            type="text"
                            className="styled-input"
                            placeholder="Search clients by name, goal, or condition..."
                            value={clientSearch}
                            onChange={(e) => setClientSearch(e.target.value)}
                            style={{ marginBottom: 14, padding: '10px 12px', fontSize: 12 }}
                        />

                        {filteredRoster.map((client) => {
                            const ov = overrides[client.id]
                            const summary = client.plan.clientSummary
                            const effectiveCal = ov?.customCalories ?? summary.dailyTargetCalories
                            const effectivePro = ov?.customProteinG ?? summary.macroTargets.proteinG

                            return (
                                <Card key={client.id} style={{ padding: '14px', marginBottom: 12 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                                <h3 style={{ margin: 0, fontSize: 15, color: 'var(--text-main)' }}>
                                                    {client.name}
                                                </h3>
                                                {client.isLiveLocalClient && (
                                                    <span style={{ fontSize: 9, fontWeight: 800, background: '#ecfdf5', color: 'var(--accent-green)', padding: '2px 6px', borderRadius: 6 }}>
                                                        LIVE SYNC
                                                    </span>
                                                )}
                                                {ov?.approved && (
                                                    <span style={{ fontSize: 9, fontWeight: 800, background: '#eff6ff', color: 'var(--accent-blue)', padding: '2px 6px', borderRadius: 6 }}>
                                                        ✓ APPROVED
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                                                {summary.goalLabel} • {summary.dietaryPreference.toUpperCase()}
                                            </div>
                                            {client.assignedCoachName && (
                                                <div style={{ fontSize: 10, color: 'var(--accent-blue)', fontWeight: 700, marginTop: 2 }}>
                                                    🩺 Assigned: {client.assignedCoachName}{client.trackId ? ` • ${client.trackId.toUpperCase()} Track` : ''}
                                                </div>
                                            )}
                                        </div>
                                        <span style={{ fontSize: 12, fontWeight: 900, color: 'var(--accent-green)' }}>
                                            {client.adherencePct}% Adherence
                                        </span>
                                    </div>

                                    <div
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(3, 1fr)',
                                            gap: 6,
                                            background: '#f8fafc',
                                            borderRadius: 10,
                                            padding: '8px',
                                            textAlign: 'center',
                                            marginBottom: 8,
                                            fontSize: 11,
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>Mifflin BMR</div>
                                            <div style={{ fontWeight: 800 }}>{summary.bmr} kcal</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>PAL • TDEE</div>
                                            <div style={{ fontWeight: 800, color: 'var(--accent-blue)' }}>
                                                {summary.activityMultiplier}x • {summary.tdee}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>Target</div>
                                            <div style={{ fontWeight: 800, color: 'var(--accent-green)' }}>
                                                {effectiveCal} kcal / {effectivePro}g P
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                                        {summary.isAthlete && (
                                            <span style={{ fontSize: 9, fontWeight: 800, background: '#ecfdf5', color: 'var(--accent-green)', padding: '2px 7px', borderRadius: 6 }}>
                                                🏋️ Athlete High-P/F
                                            </span>
                                        )}
                                        {summary.activeConditions.map((c) => (
                                            <span key={c} style={{ fontSize: 9, fontWeight: 800, background: '#fef2f2', color: '#dc2626', padding: '2px 7px', borderRadius: 6, textTransform: 'uppercase' }}>
                                                {c.replace('_', ' ')}
                                            </span>
                                        ))}
                                    </div>

                                    {ov?.coachNote && (
                                        <div style={{ fontSize: 11, color: 'var(--accent-blue)', fontStyle: 'italic', marginBottom: 8 }}>
                                            📝 Coach Note: {ov.coachNote}
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => openClientInspect(client)}
                                        style={{
                                            width: '100%',
                                            padding: '9px',
                                            borderRadius: 10,
                                            border: 'none',
                                            background: 'linear-gradient(90deg, var(--accent-green), var(--accent-blue))',
                                            color: '#fff',
                                            fontSize: 11,
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Inspect Plan, Biometrics &amp; Override →
                                    </button>
                                </Card>
                            )
                        })}
                    </div>
                )}

                {/* ================================================================= */}
                {/* TAB 2: CLIENT MEAL LOGS & COACH REPLY */}
                {/* ================================================================= */}
                {activeTab === 'meals' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <div className="section-title" style={{ margin: 0 }}>
                                Client Meal Logs &amp; Photos ({loggedMeals.length})
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    try {
                                        const raw = localStorage.getItem(todayChatKey)
                                        setChatMessages(raw ? JSON.parse(raw) : [])
                                    } catch {
                                        // ignore
                                    }
                                }}
                                style={{
                                    background: '#eff6ff',
                                    border: '1px solid #bfdbfe',
                                    color: 'var(--accent-blue)',
                                    borderRadius: 8,
                                    padding: '4px 8px',
                                    fontSize: 10,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                }}
                            >
                                ↻ Refresh
                            </button>
                        </div>

                        {userMealPhotos.length > 0 && (
                            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 12 }}>
                                {userMealPhotos.map((p, idx) => (
                                    <img
                                        key={idx}
                                        src={p.imageUrl}
                                        alt="Client meal"
                                        style={{ width: 96, height: 96, borderRadius: 12, objectFit: 'cover', border: '2px solid var(--accent-gold)', flexShrink: 0 }}
                                    />
                                ))}
                            </div>
                        )}

                        {loggedMeals.length === 0 ? (
                            <Card style={{ textAlign: 'center', padding: '24px 16px' }}>
                                <div style={{ fontSize: 28, marginBottom: 6 }}>🥗</div>
                                <div style={{ fontSize: 13, fontWeight: 700 }}>No meals logged in Chat today yet</div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                                    When your client uploads a meal photo or types what they ate in Chat, their macro analysis appears here for review.
                                </div>
                            </Card>
                        ) : (
                            loggedMeals.map((m, idx) => (
                                <Card key={idx} style={{ padding: '12px 14px', marginBottom: 10 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
                                        <span style={{ fontWeight: 800, color: 'var(--accent-blue)' }}>Logged at {m.timestamp}</span>
                                        <span style={{ fontWeight: 800, color: m.parsedMeal.isProtocolCompliant ? 'var(--accent-green)' : '#dc2626' }}>
                                            {m.parsedMeal.isProtocolCompliant ? '✓ Compliant' : '⚠ Clinical Alert'}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{m.text}</div>
                                    {m.parsedMeal.clinicalWarnings.length > 0 && (
                                        <div style={{ fontSize: 10, color: '#b91c1c', background: '#fef2f2', padding: '6px 8px', borderRadius: 8, marginBottom: 6 }}>
                                            {m.parsedMeal.clinicalWarnings.join(' • ')}
                                        </div>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => handleSendCoachReply(`Reviewed your meal (${m.parsedMeal.totalCalories} kcal, ${m.parsedMeal.totalProtein}g P) — ${m.parsedMeal.isProtocolCompliant ? 'great adherence!' : 'please watch the flagged clinical item.'}`)}
                                        style={{
                                            background: '#ecfdf5',
                                            border: '1px solid #a7f3d0',
                                            color: 'var(--accent-green)',
                                            borderRadius: 8,
                                            padding: '5px 10px',
                                            fontSize: 10,
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        ✓ Send Quick Review to Client
                                    </button>
                                </Card>
                            ))
                        )}

                        <div className="section-title">Reply Directly to Client Chat</div>
                        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
                            {[
                                'Great protein hit today! Keep hydration up.',
                                'Remember to swap refined carbs for Low-GI Ragi or Brown Rice.',
                                'Awesome workout recovery — enjoy your post-training meal!',
                            ].map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setReplyText(preset)}
                                    style={{
                                        whiteSpace: 'nowrap',
                                        background: '#eff6ff',
                                        border: '1px solid #bfdbfe',
                                        color: 'var(--accent-blue)',
                                        borderRadius: 14,
                                        padding: '5px 10px',
                                        fontSize: 10,
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                    }}
                                >
                                    💬 {preset.slice(0, 32)}...
                                </button>
                            ))}
                        </div>
                        <Card>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault()
                                    handleSendCoachReply(replyText)
                                }}
                            >
                                <textarea
                                    className="styled-input"
                                    rows={3}
                                    placeholder="Write feedback to your client (posts directly into their Chat tab as Coach Arjun)..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    style={{ marginBottom: 10, resize: 'none' }}
                                />
                                <Button type="submit">Send Coach Feedback →</Button>
                            </form>
                        </Card>
                    </div>
                )}

                {/* ================================================================= */}
                {/* TAB 3: COACH SCHEDULE (JOIN / RESCHEDULE / CANCEL) */}
                {/* ================================================================= */}
                {activeTab === 'schedule' && (
                    <div>
                        <div className="section-title" style={{ marginTop: 0 }}>
                            Client Appointments Schedule ({confirmedAppointments.length})
                        </div>

                        {activeCallApt && (
                            <Card style={{ background: 'linear-gradient(135deg, #ecfdf5, #eff6ff)', border: '1.5px solid var(--accent-blue)', marginBottom: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-blue)' }}>🎥 COACH TELEHEALTH ROOM LIVE</div>
                                        <div style={{ fontSize: 13, fontWeight: 800 }}>{activeCallApt.serviceTitle} • {activeCallApt.confirmationCode}</div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveCallApt(null)}
                                        style={{ background: '#fee2e2', border: 'none', color: '#dc2626', borderRadius: 8, padding: '6px 10px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                                    >
                                        End Call
                                    </button>
                                </div>
                            </Card>
                        )}

                        {confirmedAppointments.length === 0 ? (
                            <Card style={{ textAlign: 'center', padding: '24px 16px' }}>
                                <div style={{ fontSize: 28, marginBottom: 6 }}>📅</div>
                                <div style={{ fontSize: 13, fontWeight: 700 }}>No upcoming client bookings yet</div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                                    Bookings scheduled by clients from the Booking tab appear here automatically.
                                </div>
                            </Card>
                        ) : (
                            confirmedAppointments.map((apt) => (
                                <Card key={apt.id} style={{ padding: '14px', marginBottom: 10, borderLeft: '4px solid var(--accent-blue)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                        <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-blue)' }}>
                                            {apt.icon} {apt.serviceTitle} • {apt.confirmationCode}
                                        </span>
                                        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent-green)' }}>{apt.mode}</span>
                                    </div>
                                    <div style={{ fontSize: 14, fontWeight: 800 }}>
                                        {apt.specialist}
                                        {apt.clientName && (
                                            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-green)', marginLeft: 8 }}>
                                                • Client: {apt.clientName}
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 8px' }}>
                                        🗓 {apt.dateLabel} at <strong>{apt.timeSlot}</strong>
                                    </div>
                                    {apt.notes && <div style={{ fontSize: 11, fontStyle: 'italic', marginBottom: 8 }}>📝 {apt.notes}</div>}
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <button
                                            type="button"
                                            onClick={() => setActiveCallApt(apt)}
                                            style={{
                                                flex: 1,
                                                padding: '7px 10px',
                                                borderRadius: 8,
                                                border: 'none',
                                                background: 'linear-gradient(90deg, var(--accent-green), var(--accent-blue))',
                                                color: '#fff',
                                                fontSize: 11,
                                                fontWeight: 800,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            🎥 Start Session
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setReschedApt(apt)
                                                setReschedDateIso(apt.dateIso)
                                                setReschedSlot(apt.timeSlot)
                                            }}
                                            style={{
                                                padding: '7px 10px',
                                                borderRadius: 8,
                                                border: '1px solid #cbd5e1',
                                                background: '#f8fafc',
                                                color: 'var(--text-main)',
                                                fontSize: 11,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Reschedule
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setAppointments(cancelAppointment(apt.id))}
                                            style={{
                                                padding: '7px 10px',
                                                borderRadius: 8,
                                                border: '1px solid #fecaca',
                                                background: '#fef2f2',
                                                color: '#dc2626',
                                                fontSize: 11,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                )}

                {/* ================================================================= */}
                {/* TAB 4: TESTIMONIALS MODERATION & UPLOAD */}
                {/* ================================================================= */}
                {activeTab === 'testimonials' && (
                    <div style={{ paddingBottom: 12 }}>
                        <TestimonialsSection moderatorMode={true} />
                    </div>
                )}

                {/* ================================================================= */}
                {/* TAB 5: COACH ADMIN DIRECTORY & EVENTS MANAGER */}
                {/* ================================================================= */}
                {activeTab === 'manage' && (
                    <div style={{ margin: '-18px' }}>
                        <BookingPortalView
                            isCoachMode={true}
                            isOwner={isOwner}
                            clientEmail={userEmail}
                            onNavigatePlans={() => {}}
                            onNavigateSupport={() => {}}
                            onRetakeOnboarding={onSignOut}
                        />
                    </div>
                )}
            </div>

            {/* Coach Bottom Navigation */}
            <nav className="bottom-nav" aria-label="Coach Portal Navigation">
                {[
                    { id: 'clients' as const, label: 'Clients' },
                    { id: 'meals' as const, label: 'Meal Logs' },
                    { id: 'schedule' as const, label: 'Schedule' },
                    { id: 'testimonials' as const, label: 'Testimonials' },
                    { id: 'manage' as const, label: 'Events & Team' },
                ].map((t) => {
                    const isActive = activeTab === t.id
                    return (
                        <button
                            key={t.id}
                            type="button"
                            className={`nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => setActiveTab(t.id)}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 22 }}>
                                <CoachTabIcon id={t.id} active={isActive} />
                            </span>
                            <span>{t.label}</span>
                        </button>
                    )
                })}
            </nav>

            {/* MODAL 1: ADD NEW CLIENT */}
            {showAddClient && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.55)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 60,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                    }}
                    onClick={() => setShowAddClient(false)}
                >
                    <div
                        style={{
                            width: '100%',
                            maxWidth: 440,
                            background: '#ffffff',
                            borderTopLeftRadius: 22,
                            borderTopRightRadius: 22,
                            padding: '20px 18px 28px',
                            maxHeight: '88vh',
                            overflowY: 'auto',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <h2 style={{ margin: 0, fontSize: 17 }}>➕ Add New Client</h2>
                            <button
                                type="button"
                                onClick={() => setShowAddClient(false)}
                                style={{ background: '#f1f5f9', border: 'none', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontWeight: 800 }}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleCreateClient}>
                            <div className="input-group">
                                <label className="input-label">Client Full Name *</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={newClient.name}
                                    onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                                    placeholder="e.g., Vikram Singh"
                                    required
                                />
                            </div>
                            <div className="grid-2">
                                <div className="input-group">
                                    <label className="input-label">Age</label>
                                    <input
                                        type="number"
                                        className="styled-input"
                                        value={newClient.age}
                                        onChange={(e) => setNewClient({ ...newClient, age: Number(e.target.value) })}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Sex</label>
                                    <select
                                        className="styled-select"
                                        value={newClient.sex}
                                        onChange={(e) => setNewClient({ ...newClient, sex: e.target.value as 'Male' | 'Female' })}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid-2">
                                <div className="input-group">
                                    <label className="input-label">Weight (kg)</label>
                                    <input
                                        type="number"
                                        className="styled-input"
                                        value={newClient.weightKg}
                                        onChange={(e) => setNewClient({ ...newClient, weightKg: Number(e.target.value) })}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Height (cm)</label>
                                    <input
                                        type="number"
                                        className="styled-input"
                                        value={newClient.heightCm}
                                        onChange={(e) => setNewClient({ ...newClient, heightCm: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="grid-2">
                                <div className="input-group">
                                    <label className="input-label">Goal</label>
                                    <select
                                        className="styled-select"
                                        value={newClient.primaryGoal}
                                        onChange={(e) => setNewClient({ ...newClient, primaryGoal: e.target.value as any })}
                                    >
                                        <option value="lose_fat">Fat Loss</option>
                                        <option value="build_muscle">Muscle Gain</option>
                                        <option value="maintain">Maintenance</option>
                                        <option value="recomp">Recomp</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Diet</label>
                                    <select
                                        className="styled-select"
                                        value={newClient.dietaryPreference}
                                        onChange={(e) => setNewClient({ ...newClient, dietaryPreference: e.target.value as any })}
                                    >
                                        <option value="omnivore">Omnivore</option>
                                        <option value="vegetarian">Vegetarian</option>
                                        <option value="vegan">Vegan</option>
                                    </select>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Activity Level (PAL)</label>
                                <select
                                    className="styled-select"
                                    value={newClient.activityLevel}
                                    onChange={(e) => setNewClient({ ...newClient, activityLevel: e.target.value })}
                                >
                                    <option value="Sedentary (Desk Job)">Sedentary (1.2x)</option>
                                    <option value="Lightly Active (1-3 days/wk)">Lightly Active (1.375x)</option>
                                    <option value="Moderately Active (Moderate exercise 3-5 days/week)">Moderately Active (1.55x)</option>
                                    <option value="Very Active (Hard exercise 6-7 days/week)">Very Active / Athlete (1.725x)</option>
                                    <option value="Extremely Active (2x training)">Extremely Active (1.9x)</option>
                                </select>
                            </div>
                            <Button type="submit">Create Client &amp; Generate Plan ✓</Button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: CLIENT INSPECTOR (MACROS OVERRIDE / 5-MEAL PLAN / 19-Q ASSESSMENT) */}
            {selectedClient && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.55)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 60,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                    }}
                    onClick={() => setSelectedClient(null)}
                >
                    <div
                        style={{
                            width: '100%',
                            maxWidth: 440,
                            background: '#ffffff',
                            borderTopLeftRadius: 22,
                            borderTopRightRadius: 22,
                            padding: '20px 18px 28px',
                            maxHeight: '88vh',
                            overflowY: 'auto',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <div>
                                <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', textTransform: 'uppercase' }}>
                                    Coach Clinical Review
                                </div>
                                <h2 style={{ margin: '2px 0 0', fontSize: 17 }}>{selectedClient.name}</h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedClient(null)}
                                style={{ background: '#f1f5f9', border: 'none', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontWeight: 800 }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* Sub-tabs inside Inspector */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 14 }}>
                            {[
                                { id: 'macros' as const, label: 'Macros' },
                                { id: 'meals' as const, label: '5-Meals' },
                                { id: 'exercise' as const, label: '7-Day Gym' },
                                { id: 'intake' as const, label: 'Intake' },
                            ].map((st) => (
                                <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setInspectorTab(st.id)}
                                    style={{
                                        padding: '7px 4px',
                                        borderRadius: 8,
                                        border: inspectorTab === st.id ? '1.5px solid var(--accent-blue)' : '1px solid #cbd5e1',
                                        background: inspectorTab === st.id ? '#eff6ff' : '#f8fafc',
                                        color: inspectorTab === st.id ? 'var(--accent-blue)' : 'var(--text-muted)',
                                        fontSize: 10,
                                        fontWeight: 800,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {st.label}
                                </button>
                            ))}
                        </div>

                        {inspectorTab === 'macros' && (
                            <>
                                <div style={{ background: '#f8fafc', borderRadius: 12, padding: '10px 12px', fontSize: 11, marginBottom: 14 }}>
                                    <div><strong>Mifflin–St Jeor:</strong> {selectedClient.plan.clientSummary.bmrFormulaDetail}</div>
                                    <div style={{ marginTop: 4 }}><strong>Activity PAL:</strong> {selectedClient.plan.clientSummary.activityMultiplierLabel}</div>
                                    <div style={{ marginTop: 4 }}><strong>Allergies:</strong> {selectedClient.plan.clientSummary.allergiesApplied.join(', ') || 'None'}</div>
                                </div>

                                <form onSubmit={handleSaveOverride}>
                                    <div className="grid-2">
                                        <div className="input-group">
                                            <label className="input-label">Calories (kcal)</label>
                                            <input type="number" className="styled-input" value={overrideCal} onChange={(e) => setOverrideCal(e.target.value)} required />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Protein (g)</label>
                                            <input type="number" className="styled-input" value={overrideProtein} onChange={(e) => setOverrideProtein(e.target.value)} required />
                                        </div>
                                    </div>
                                    <div className="grid-2">
                                        <div className="input-group">
                                            <label className="input-label">Carbs (g)</label>
                                            <input type="number" className="styled-input" value={overrideCarbs} onChange={(e) => setOverrideCarbs(e.target.value)} required />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Fat (g)</label>
                                            <input type="number" className="styled-input" value={overrideFat} onChange={(e) => setOverrideFat(e.target.value)} required />
                                        </div>
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">Coach Clinical Note</label>
                                        <input
                                            type="text"
                                            className="styled-input"
                                            value={coachNote}
                                            onChange={(e) => setCoachNote(e.target.value)}
                                            placeholder="e.g., Keep post-workout carbs on training days..."
                                        />
                                    </div>

                                    <Button type="submit">Approve &amp; Sync Client Protocol ✓</Button>
                                </form>
                            </>
                        )}

                        {inspectorTab === 'meals' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {selectedClient.plan.meals.map((meal) => (
                                    <div key={meal.name} style={{ background: '#f8fafc', borderRadius: 10, padding: '10px', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, marginBottom: 4 }}>
                                            <span>{meal.icon} {meal.name} ({meal.time})</span>
                                            <span style={{ color: 'var(--accent-blue)' }}>{meal.totalCalories} kcal</span>
                                        </div>
                                        {meal.items.map((item, idx) => (
                                            <div key={idx} style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                                                <span>• {item.food.name}</span>
                                                <strong style={{ color: 'var(--accent-green)' }}>{item.servingGrams}g</strong>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}

                        {inspectorTab === 'exercise' && (() => {
                            const exProgram = generate7DayExerciseProgram(selectedClient.intake, selectedClient.trackId)
                            return (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {exProgram.safetyAlerts.length > 0 && (
                                        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 8, padding: '8px 10px', fontSize: 10, color: 'var(--accent-green)', fontWeight: 700 }}>
                                            {exProgram.safetyAlerts.join(' • ')}
                                        </div>
                                    )}
                                    {exProgram.days.map((d) => (
                                        <div key={d.dayIndex} style={{ background: '#f8fafc', borderRadius: 10, padding: '10px', border: '1px solid #e2e8f0' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, marginBottom: 4 }}>
                                                <span style={{ color: d.isRecoveryDay ? '#b45309' : 'var(--accent-green)' }}>
                                                    {d.dayName}: {d.theme}
                                                </span>
                                                <span style={{ color: 'var(--accent-blue)' }}>{d.estimatedMinutes}m</span>
                                            </div>
                                            {d.exercises.map((ex, i) => (
                                                <div key={i} style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                                                    <span>• {ex.exercise.name}</span>
                                                    <strong style={{ color: 'var(--text-main)' }}>{ex.setsRepsBase}</strong>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            )
                        })()}

                        {inspectorTab === 'intake' && (
                            <div style={{ background: '#f8fafc', borderRadius: 12, padding: '12px', fontSize: 11, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <div><strong>Assigned Coach:</strong> {selectedClient.assignedCoachName || 'Coach Arjun Mehta'}</div>
                                {selectedClient.trackId && <div><strong>Program Track:</strong> {selectedClient.trackId.toUpperCase()}</div>}
                                {selectedClient.medicalConsultTime && <div><strong>Medical Clearance:</strong> {selectedClient.medicalConsultTime}</div>}
                                <div><strong>Biometrics:</strong> {selectedClient.intake.age}y • {selectedClient.intake.sex} • {selectedClient.intake.weightKg}kg • {selectedClient.intake.heightCm}cm</div>
                                <div><strong>Goal:</strong> {selectedClient.plan.clientSummary.goalLabel}</div>
                                <div><strong>Medical Conditions:</strong> {selectedClient.intake.medicalConditionsText || selectedClient.plan.clientSummary.activeConditions.join(', ') || 'None'}</div>
                                <div><strong>Medications:</strong> {selectedClient.intake.medications || 'None'}</div>
                                <div><strong>Allergies:</strong> {selectedClient.plan.clientSummary.allergiesApplied.join(', ') || 'None'}</div>
                                <div><strong>Circadian Schedule:</strong> Wake {selectedClient.plan.clientSummary.circadianRhythm.wakeUpTime} • Sleep {selectedClient.plan.clientSummary.circadianRhythm.bedTime}</div>
                                <div><strong>Hydration Target:</strong> {selectedClient.plan.clientSummary.waterIntakeTarget}</div>
                                {selectedClient.latestCheckIn && (
                                    <div style={{ marginTop: 4, padding: '6px 8px', background: '#ecfdf5', borderRadius: 8, color: 'var(--accent-green)' }}>
                                        <strong>Latest Weekly Check-in:</strong> {selectedClient.latestCheckIn.weightKg}kg • Waist {selectedClient.latestCheckIn.waistCm}cm ({selectedClient.latestCheckIn.verdictTitle})
                                    </div>
                                )}
                                {selectedClient.isLiveLocalClient && (
                                    <div style={{ marginTop: 4, padding: '6px 8px', background: '#eff6ff', borderRadius: 8, color: 'var(--accent-blue)' }}>
                                        <strong>Live Wearable Sync:</strong> ❤️ {liveTelemetry.heartRate} bpm • 👣 {liveTelemetry.steps.toLocaleString()} steps • SpO₂ {liveTelemetry.spo2 ?? 98}%
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* MODAL 3: COACH RESCHEDULE APPOINTMENT */}
            {reschedApt && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.55)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 60,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                    }}
                    onClick={() => setReschedApt(null)}
                >
                    <div
                        style={{ width: '100%', maxWidth: 440, background: '#ffffff', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: '20px 18px 28px' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>📅 Reschedule {reschedApt.confirmationCode}</h3>
                        <form onSubmit={handleConfirmReschedule}>
                            <div className="input-group">
                                <label className="input-label">New Date</label>
                                <select className="styled-select" value={reschedDateIso} onChange={(e) => setReschedDateIso(e.target.value)}>
                                    {dates.map((d) => (
                                        <option key={d.iso} value={d.iso}>{d.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">New Time Slot</label>
                                <select className="styled-select" value={reschedSlot} onChange={(e) => setReschedSlot(e.target.value)}>
                                    {DEFAULT_TIME_SLOTS.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                            <Button type="submit">Confirm New Time ✓</Button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
