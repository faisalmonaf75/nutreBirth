import { useState, useEffect, useMemo } from 'react'
import Card from '../../components/common/Card'
import RuleBadge from '../../components/common/RuleBadge'
import BrandLogo from '../../components/common/BrandLogo'
import CollapsibleSection from '../../components/common/CollapsibleSection'
import { getProtocolData } from '../../services/protocolEngine'
import { generateAutomatedNutritionPlan } from '../../services/clinicalPlanEngine'
import { generate7DayExerciseProgram } from '../../services/exercisePlanEngine'
import { getEffectiveClientTargets } from '../../services/coachPortalService'
import { wearableService } from '../../services/wearableService'
import type { TrackId, IntakeDiagnostics, CheckInRecord, BiometricTelemetry, WearableDevice } from '../../types'

interface HubViewProps {
    trackId: TrackId
    intake?: IntakeDiagnostics
    onRetakeTriage?: () => void
    onOpenCheckIn?: () => void
    onOpenClinicalPlan?: () => void
    refeedActive?: boolean
    refeedTargets?: {
        calories: number
        protein: number
        carbs: number
        fat: number
        extraCarbsG: number
    }
    latestCheckIn?: CheckInRecord
}

export default function HubView({
    trackId,
    intake,
    onRetakeTriage,
    onOpenCheckIn,
    onOpenClinicalPlan,
    refeedActive = false,
    refeedTargets,
    latestCheckIn,
}: HubViewProps) {
    const protocol = getProtocolData(trackId)
    const [isRefeedDay, setIsRefeedDay] = useState(refeedActive)
    const [selectedWorkoutDay, setSelectedWorkoutDay] = useState<number>(() => (new Date().getDay() + 6) % 7)
    const [exercisePhase, setExercisePhase] = useState<'base' | 'progression'>('base')
    const [telemetry, setTelemetry] = useState<BiometricTelemetry>(wearableService.getLatestTelemetry())
    const [connectedDevices, setConnectedDevices] = useState<WearableDevice[]>(wearableService.getConnectedDevices())

    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
        wearables: false,
        actions: false,
        targets: true,
        meals: false,
        exercise: false,
        rules: false,
    })

    const toggleSection = (key: string) => {
        setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    const allExpanded = Object.values(openSections).every(Boolean)
    const toggleAllSections = () => {
        const next = !allExpanded
        setOpenSections({
            wearables: next,
            actions: next,
            targets: next,
            meals: next,
            exercise: next,
            rules: next,
        })
    }

    useEffect(() => {
        const unsubT = wearableService.subscribeTelemetry(setTelemetry)
        const unsubD = wearableService.subscribeDevices(setConnectedDevices)
        return () => {
            unsubT()
            unsubD()
        }
    }, [])

    const activeDevice = connectedDevices.find((d) => d.isStreaming) || connectedDevices[0]
    const hrZone = wearableService.getHeartRateZone(telemetry.heartRate)

    const automatedPlan = useMemo(() => {
        return generateAutomatedNutritionPlan({
            fullName: intake?.fullName || 'faisalmonaf75',
            age: intake?.age || 29,
            sex: (intake?.sex as 'Male' | 'Female') || 'Male',
            weightKg: intake?.weightKg || 76,
            heightCm: intake?.heightCm || 178,
            activityLevel: intake?.activityLevel || 'Moderately Active (Moderate exercise 3-5 days/week)',
            dietaryPreference: (intake?.dietaryPreference as any) || 'omnivore',
            primaryGoal: intake?.primaryGoal || 'lose_fat',
            primaryNutritionGoal: intake?.primaryNutritionGoal,
            commitmentScale: intake?.commitmentScale,
            healthConditions: intake?.healthConditions || [],
            medicalConditionsText: intake?.medicalConditionsText,
            medicationsText: intake?.medications,
            allergies: intake?.allergies || [],
            exerciseDaysPerWeek: intake?.exerciseDaysPerWeek,
            exerciseTypes: intake?.exerciseTypes,
            consumptionFrequency: intake?.consumptionFrequency,
            wakeUpTime: intake?.wakeUpTime,
            bedTime: intake?.bedtime,
            waterIntake: intake?.waterIntake,
            dietaryRestrictionsText: intake?.culturalRestrictions,
        })
    }, [intake])

    const exerciseProgram = useMemo(() => {
        return generate7DayExerciseProgram(
            intake || {
                age: 29,
                sex: 'Male',
                weightKg: 76,
                heightCm: 178,
                activityLevel: 'Moderately Active (Moderate exercise 3-5 days/week)',
                exerciseDaysPerWeek: 4,
            },
            trackId
        )
    }, [intake, trackId])

    const activeWorkoutDay = exerciseProgram.days[selectedWorkoutDay] || exerciseProgram.days[0]

    const effectiveTargets = getEffectiveClientTargets('client_local', automatedPlan.clientSummary.macroTargets)
    const assignedCoachName = intake?.assignedCoachName || 'Coach Arjun Mehta'

    const activeDailyTargets = (isRefeedDay && refeedTargets)
        ? refeedTargets
        : {
            calories: effectiveTargets.calories,
            protein: effectiveTargets.proteinG,
            carbs: effectiveTargets.carbsG,
            fat: effectiveTargets.fatG,
            fiber: effectiveTargets.fiberG,
        }

    return (
        <div className="view-container">
            <header className="header">
                <div className="header-left">
                    <BrandLogo size={38} />
                    <div>
                        <h1 style={{ fontSize: 20 }}>3Ms Hub</h1>
                        <span
                            style={{
                                fontSize: 10,
                                color: 'var(--accent-cyan)',
                                textTransform: 'uppercase',
                                fontWeight: 800,
                                letterSpacing: '0.5px',
                            }}
                        >
                            {protocol.title}
                        </span>
                    </div>
                </div>
                {onRetakeTriage && (
                    <button
                        type="button"
                        onClick={onRetakeTriage}
                        style={{
                            background: '#e2e8f0',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-muted)',
                            padding: '6px 10px',
                            borderRadius: 8,
                            fontSize: 10,
                            cursor: 'pointer',
                            fontWeight: 700,
                        }}
                    >
                        ⚙ Protocol
                    </button>
                )}
            </header>

            <div className="content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <div className="db-badge" style={{ marginBottom: 0 }}>
                        🩺 {assignedCoachName} {effectiveTargets.coachApproved ? '• ✓ Approved' : '• Mifflin–St Jeor'}
                    </div>
                    <button
                        type="button"
                        onClick={toggleAllSections}
                        style={{
                            background: '#ffffff',
                            border: '1px solid #c69e4e',
                            color: '#113222',
                            borderRadius: 999,
                            padding: '5px 10px',
                            fontSize: 10,
                            fontWeight: 800,
                            cursor: 'pointer',
                            flexShrink: 0,
                        }}
                    >
                        {allExpanded ? 'Collapse All ▴' : 'Expand All ▾'}
                    </button>
                </div>

                {/* 1. Real-time Wearable Biometrics (Collapsible) */}
                {activeDevice && (
                    <CollapsibleSection
                        title="Live Wearable Sync"
                        icon="⌚"
                        summary={`${activeDevice.name} • ❤️ ${telemetry.heartRate} bpm • 👣 ${telemetry.steps.toLocaleString()}`}
                        isOpen={openSections.wearables}
                        onToggle={() => toggleSection('wearables')}
                    >
                        <div
                            style={{
                                background: '#f5f2e9',
                                border: '1px solid #dfd8c8',
                                borderRadius: 12,
                                padding: '10px 12px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: 11,
                            }}
                        >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span
                                style={{
                                    display: 'inline-block',
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: 'var(--accent-green)',
                                    boxShadow: '0 0 6px var(--accent-green)',
                                }}
                            />
                            <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                                {activeDevice.name}
                            </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ color: 'var(--accent-pink)', fontWeight: 800 }}>
                                ❤️ {telemetry.heartRate} <span style={{ fontSize: 9, color: hrZone.color }}>({hrZone.label.split('/')[0].trim()})</span>
                            </span>
                            <span style={{ color: 'var(--accent-green)', fontWeight: 800 }}>
                                👣 {telemetry.steps.toLocaleString()}
                            </span>
                        </div>
                    </div>
                    </CollapsibleSection>
                )}

                {/* 2. Weekly Check-In & Automated Diet Plan (Collapsible) */}
                {(onOpenCheckIn || onOpenClinicalPlan) && (
                    <CollapsibleSection
                        title="Check-In & Clinical Diet Plan"
                        icon="🥗"
                        summary={latestCheckIn ? `Last Check-In: ${latestCheckIn.weightKg}kg • View Clinical Plan` : 'Log Weekly Check-In & View Personalized Diet'}
                        isOpen={openSections.actions}
                        onToggle={() => toggleSection('actions')}
                    >
                {onOpenCheckIn && (
                    <div
                        style={{
                            background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.12), rgba(0, 255, 136, 0.08))',
                            border: '1px solid rgba(0, 212, 255, 0.35)',
                            borderRadius: 14,
                            padding: '12px 14px',
                            marginBottom: 16,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                        }}
                    >
                        <div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                🔔 Weekly Check-In Protocol
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-main)', marginTop: 2, fontWeight: 600 }}>
                                {latestCheckIn
                                    ? `Last Log: ${latestCheckIn.weightKg}kg • ${latestCheckIn.waistCm}cm (${latestCheckIn.verdictTitle})`
                                    : 'Log fasted weight & navel waist metrics'}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onOpenCheckIn}
                            className="btn-primary"
                            style={{
                                width: 'auto',
                                padding: '8px 14px',
                                fontSize: 11,
                                margin: 0,
                                flexShrink: 0,
                            }}
                        >
                            {latestCheckIn ? 'Re-Check' : 'Start →'}
                        </button>
                    </div>
                )}

                {/* Automated Clinical Nutrition Plan Trigger */}
                {onOpenClinicalPlan && (
                    <div
                        onClick={onOpenClinicalPlan}
                        style={{
                            background: 'linear-gradient(135deg, rgba(17, 50, 34, 0.06), rgba(198, 158, 78, 0.12))',
                            border: '1px solid #c69e4e',
                            borderRadius: 14,
                            padding: '12px 14px',
                            marginBottom: 0,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                        }}
                    >
                        <div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                🥗 Automated Nutrition Plan
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-main)', marginTop: 2, fontWeight: 700 }}>
                                View Personalized Clinical Diet Plan
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                                Calibrated from clinical food database & intake biometrics
                            </div>
                        </div>

                        <span
                            style={{
                                fontSize: 10,
                                fontWeight: 800,
                                color: '#113222',
                                textTransform: 'uppercase',
                                padding: '6px 10px',
                                background: '#f5f2e9',
                                borderRadius: 8,
                                border: '1px solid #c69e4e',
                            }}
                        >
                            View →
                        </span>
                    </div>
                )}
                    </CollapsibleSection>
                )}

                {/* 2. Refeed State Banner & Toggle */}
                {refeedActive && refeedTargets && (
                    <div
                        style={{
                            background: isRefeedDay
                                ? '#eef3ef'
                                : '#f5f2e9',
                            border: `1px solid ${isRefeedDay ? 'var(--accent-cyan)' : 'var(--border-color)'}`,
                            borderRadius: 14,
                            padding: '12px 14px',
                            marginBottom: 16,
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                                ⚡ 48-Hour High-Carb Refeed Mode
                            </span>
                            <button
                                type="button"
                                onClick={() => setIsRefeedDay(!isRefeedDay)}
                                style={{
                                    background: isRefeedDay ? 'var(--accent-cyan)' : '#222',
                                    color: isRefeedDay ? '#000' : 'var(--text-muted)',
                                    border: 'none',
                                    padding: '4px 10px',
                                    borderRadius: 12,
                                    fontSize: 10,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                }}
                            >
                                {isRefeedDay ? 'ACTIVE (Refeed)' : 'Toggle ON'}
                            </button>
                        </div>
                        <p style={{ fontSize: 11, color: 'var(--text-main)', margin: 0, lineHeight: 1.4 }}>
                            {isRefeedDay
                                ? `+${refeedTargets.extraCarbsG}g Carbs active to reset leptin and lower cortisol. Enjoy the extra rice and potatoes.`
                                : 'Deficit day mode. Tap "Toggle ON" to switch your plate to weekend refeed targets.'}
                        </p>
                    </div>
                )}

                {/* 3. Daily Targets & Mifflin-St Jeor Metabolic Breakdown (Collapsible) */}
                <CollapsibleSection
                    title="Daily Macro & BMR Targets"
                    icon="🎯"
                    summary={`${activeDailyTargets.calories} kcal • P ${activeDailyTargets.protein}g • C ${activeDailyTargets.carbs}g • F ${activeDailyTargets.fat}g`}
                    isOpen={openSections.targets}
                    onToggle={() => toggleSection('targets')}
                >
                <Card style={{ marginBottom: 0, border: 'none', padding: 0, boxShadow: 'none' }}>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-end',
                            marginBottom: 10,
                        }}
                    >
                        <div>
                            <div
                                style={{
                                    fontSize: 10,
                                    color: 'var(--text-muted)',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.8px',
                                }}
                            >
                                {isRefeedDay
                                    ? 'Refeed Day Targets (TDEE Maintenance)'
                                    : `${automatedPlan.clientSummary.goalLabel}`}
                            </div>
                            <div
                                style={{
                                    fontSize: 28,
                                    fontWeight: 900,
                                    color: 'var(--accent-cyan)',
                                    lineHeight: 1.1,
                                    marginTop: 4,
                                }}
                            >
                                {activeDailyTargets.calories.toLocaleString()}{' '}
                                <span style={{ fontSize: 13, color: '#9ca3af', fontWeight: 600 }}>
                                    Kcal / day
                                </span>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-green)' }}>
                                P: {activeDailyTargets.protein}g ({automatedPlan.clientSummary.proteinPerKg} g/kg)
                            </div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-cyan)' }}>
                                C: {activeDailyTargets.carbs}g {isRefeedDay && refeedTargets ? `(+${refeedTargets.extraCarbsG}g)` : ''}
                            </div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-yellow)' }}>
                                F: {activeDailyTargets.fat}g
                            </div>
                        </div>
                    </div>

                    {/* Mifflin-St Jeor BMR, PAL Multiplier & TDEE Row */}
                    <div
                        style={{
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: 10,
                            padding: '10px 12px',
                            marginTop: 8,
                        }}
                    >
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center', marginBottom: 6 }}>
                            <div>
                                <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                                    Mifflin BMR
                                </div>
                                <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--text-main)' }}>
                                    {automatedPlan.clientSummary.bmr} kcal
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                                    Activity PAL
                                </div>
                                <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--accent-green)' }}>
                                    {automatedPlan.clientSummary.activityMultiplier}x
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                                    TDEE
                                </div>
                                <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--accent-cyan)' }}>
                                    {automatedPlan.clientSummary.tdee} kcal
                                </div>
                            </div>
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', borderTop: '1px solid #e2e8f0', paddingTop: 6 }}>
                            {automatedPlan.clientSummary.bmrFormulaDetail}
                        </div>
                    </div>

                    {/* Active Research & Clinical Protocol Badges */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
                        {automatedPlan.clientSummary.isAthlete && (
                            <span
                                style={{
                                    fontSize: 9,
                                    fontWeight: 800,
                                    padding: '3px 7px',
                                    borderRadius: 6,
                                    background: 'rgba(0, 255, 136, 0.15)',
                                    border: '1px solid var(--accent-green)',
                                    color: 'var(--accent-green)',
                                }}
                            >
                                🏋️ ISSN Athlete High-Protein / High-Fat
                            </span>
                        )}
                        {automatedPlan.clientSummary.activeConditions.map((cond) => (
                            <span
                                key={cond}
                                style={{
                                    fontSize: 9,
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    padding: '3px 7px',
                                    borderRadius: 6,
                                    background: 'rgba(255, 64, 129, 0.15)',
                                    border: '1px solid var(--accent-pink)',
                                    color: 'var(--accent-pink)',
                                }}
                            >
                                ● {cond.replace('_', ' ')} Filter
                            </span>
                        ))}
                    </div>
                </Card>
                </CollapsibleSection>

                {/* 4. Today's Personalized Meal Plan (Collapsible) */}
                <CollapsibleSection
                    title={isRefeedDay ? "Today's Nutrition Plan (Refeed)" : "Today's Personalized Meal Plan"}
                    icon="🍽️"
                    summary={`${automatedPlan.meals.length} Meals • ${activeDailyTargets.calories} kcal total`}
                    isOpen={openSections.meals}
                    onToggle={() => toggleSection('meals')}
                >
                <div style={{ marginBottom: 0 }}>
                    {automatedPlan.meals.map((meal, idx) => (
                        <div
                            key={idx}
                            className="card"
                            style={{
                                padding: '14px',
                                marginBottom: 10,
                                borderLeft: '3px solid var(--accent-cyan)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                <div
                                    style={{
                                        fontSize: 10,
                                        color: 'var(--accent-cyan)',
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                    }}
                                >
                                    {meal.icon} {meal.name} • {meal.time}
                                </div>
                                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-main)' }}>
                                    {meal.totalCalories} kcal
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                                {meal.items.map((item, iIdx) => {
                                    const refeedBoosted =
                                        isRefeedDay &&
                                        refeedTargets &&
                                        (item.food.name.includes('Rice') || item.food.name.includes('Oats') || item.food.name.includes('Roti'))
                                    const displayGrams = refeedBoosted ? Math.round(item.servingGrams * 1.6) : item.servingGrams

                                    return (
                                        <div key={iIdx} style={{ fontSize: 12, color: 'var(--text-main)', display: 'flex', justifyContent: 'space-between' }}>
                                            <span>
                                                • <strong>{item.food.name}</strong>
                                                {item.clinicalNote && (
                                                    <span style={{ display: 'block', fontSize: 9, color: 'var(--accent-cyan)', marginLeft: 10 }}>
                                                        {item.clinicalNote}
                                                    </span>
                                                )}
                                            </span>
                                            <span style={{ color: 'var(--accent-green)', fontWeight: 700, flexShrink: 0, marginLeft: 8 }}>
                                                {displayGrams}g {refeedBoosted ? '(Refeed)' : ''}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>

                            <div style={{ fontSize: 10, color: 'var(--text-muted)', borderTop: '1px solid #e2e8f0', paddingTop: 6 }}>
                                P: <strong style={{ color: 'var(--text-main)' }}>{meal.totalProtein}g</strong> • C: <strong style={{ color: 'var(--text-main)' }}>{meal.totalCarbs}g</strong> • F: <strong style={{ color: 'var(--text-main)' }}>{meal.totalFat}g</strong> • Fiber: <strong style={{ color: 'var(--text-main)' }}>{meal.totalFiber}g</strong>
                            </div>
                        </div>
                    ))}
                </div>
                </CollapsibleSection>

                {/* 5. 7-Day Rotating Exercise Regime (Collapsible) */}
                <CollapsibleSection
                    title={`7-Day Exercise Regime (${exerciseProgram.weeklyTrainingDays}d/wk)`}
                    icon="🏋️"
                    summary={`${activeWorkoutDay.dayName} • ${activeWorkoutDay.focus} (${activeWorkoutDay.exercises.length} exercises)`}
                    isOpen={openSections.exercise}
                    onToggle={() => toggleSection('exercise')}
                >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div className="section-title" style={{ margin: 0 }}>
                        Phase &amp; Day Selector
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                        <button
                            type="button"
                            onClick={() => setExercisePhase('base')}
                            style={{
                                padding: '4px 8px',
                                borderRadius: 6,
                                border: exercisePhase === 'base' ? '1px solid var(--accent-green)' : '1px solid #cbd5e1',
                                background: exercisePhase === 'base' ? '#ecfdf5' : '#ffffff',
                                color: exercisePhase === 'base' ? 'var(--accent-green)' : 'var(--text-muted)',
                                fontSize: 9,
                                fontWeight: 800,
                                cursor: 'pointer',
                            }}
                        >
                            Wks 1–3
                        </button>
                        <button
                            type="button"
                            onClick={() => setExercisePhase('progression')}
                            style={{
                                padding: '4px 8px',
                                borderRadius: 6,
                                border: exercisePhase === 'progression' ? '1px solid var(--accent-blue)' : '1px solid #cbd5e1',
                                background: exercisePhase === 'progression' ? '#eff6ff' : '#ffffff',
                                color: exercisePhase === 'progression' ? 'var(--accent-blue)' : 'var(--text-muted)',
                                fontSize: 9,
                                fontWeight: 800,
                                cursor: 'pointer',
                            }}
                        >
                            Wks 4–6
                        </button>
                    </div>
                </div>

                {/* Day Pills (Mon - Sun) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 10 }}>
                    {exerciseProgram.days.map((day) => {
                        const active = selectedWorkoutDay === day.dayIndex
                        return (
                            <button
                                key={day.dayIndex}
                                type="button"
                                onClick={() => setSelectedWorkoutDay(day.dayIndex)}
                                style={{
                                    padding: '7px 2px',
                                    borderRadius: 8,
                                    border: active ? '1.5px solid var(--accent-green)' : '1px solid #cbd5e1',
                                    background: active ? 'var(--accent-green)' : day.isRecoveryDay ? '#f8fafc' : '#ffffff',
                                    color: active ? '#ffffff' : 'var(--text-main)',
                                    fontSize: 10,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                }}
                            >
                                {day.shortDay}
                            </button>
                        )
                    })}
                </div>

                {/* Selected Day Header & Safety Alerts */}
                <div
                    style={{
                        background: activeWorkoutDay.isRecoveryDay ? '#fefce8' : '#ecfdf5',
                        border: activeWorkoutDay.isRecoveryDay ? '1px solid #fde68a' : '1px solid #a7f3d0',
                        borderRadius: 12,
                        padding: '10px 12px',
                        marginBottom: 10,
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: activeWorkoutDay.isRecoveryDay ? '#b45309' : 'var(--accent-green)', textTransform: 'uppercase' }}>
                                {activeWorkoutDay.dayName} • {activeWorkoutDay.isRecoveryDay ? 'Active Recovery' : 'Training Day'}
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-main)' }}>
                                {activeWorkoutDay.theme}
                            </div>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent-blue)' }}>
                            ~{activeWorkoutDay.estimatedMinutes} min
                        </span>
                    </div>
                    {exerciseProgram.safetyAlerts.length > 0 && (
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
                            {exerciseProgram.safetyAlerts[0]}
                        </div>
                    )}
                </div>

                <div style={{ marginBottom: 20 }}>
                    {activeWorkoutDay.exercises.map((item, idx) => (
                        <div
                            key={item.exercise.id + '_' + idx}
                            className="card"
                            style={{
                                padding: '14px',
                                marginBottom: 10,
                                borderLeft: '4px solid var(--accent-green)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                <div>
                                    <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-blue)', textTransform: 'uppercase' }}>
                                        {item.exercise.specificFocus} • {item.exercise.movementPattern}
                                    </div>
                                    <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-main)', marginTop: 2 }}>
                                        {item.exercise.name}
                                    </div>
                                </div>
                                <div
                                    style={{
                                        fontSize: 10,
                                        background: exercisePhase === 'base' ? '#ecfdf5' : '#eff6ff',
                                        color: exercisePhase === 'base' ? 'var(--accent-green)' : 'var(--accent-blue)',
                                        border: exercisePhase === 'base' ? '1px solid #a7f3d0' : '1px solid #bfdbfe',
                                        padding: '4px 8px',
                                        borderRadius: 6,
                                        fontWeight: 800,
                                        flexShrink: 0,
                                    }}
                                >
                                    {exercisePhase === 'base' ? item.setsRepsBase : item.setsRepsProgression}
                                </div>
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.4 }}>
                                💡 {item.rationale}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                                <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)' }}>
                                    {item.exercise.targetPopulation} • Contraindications: {item.exercise.contraindications}
                                </span>
                                {item.exercise.youtubeLink && (
                                    <a
                                        href={item.exercise.youtubeLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            fontSize: 10,
                                            fontWeight: 800,
                                            color: 'var(--accent-blue)',
                                            textDecoration: 'none',
                                        }}
                                    >
                                        ▶ Form Video
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
                </CollapsibleSection>

                {/* 6. Applied AI Rules (Collapsible) */}
                <CollapsibleSection
                    title='Applied AI Rules (The "Why")'
                    icon="🧠"
                    summary={`${protocol.nutritionRules.length} Nutrition • ${protocol.exerciseRules.length} Exercise Directives`}
                    isOpen={openSections.rules}
                    onToggle={() => toggleSection('rules')}
                >
                <Card style={{ fontSize: 12, lineHeight: 1.5, marginBottom: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent-cyan)', marginBottom: 10, textTransform: 'uppercase' }}>
                        Nutrition Directives
                    </div>
                    {protocol.nutritionRules.map((rule, idx) => (
                        <div
                            key={idx}
                            style={{
                                display: 'flex',
                                gap: 10,
                                alignItems: 'flex-start',
                                marginBottom: idx === protocol.nutritionRules.length - 1 ? 0 : 10,
                                paddingBottom: idx === protocol.nutritionRules.length - 1 ? 0 : 10,
                                borderBottom: idx === protocol.nutritionRules.length - 1 ? 'none' : '1px solid #dfd8c8',
                            }}
                        >
                            <RuleBadge type={rule.type} color={rule.color} />
                            <span style={{ color: 'var(--text-main)' }}>{rule.text}</span>
                        </div>
                    ))}
                </Card>

                <Card style={{ fontSize: 12, lineHeight: 1.5 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent-green)', marginBottom: 10, textTransform: 'uppercase' }}>
                        Biomechanics &amp; Exercise Vetoes
                    </div>
                    {protocol.exerciseRules.map((rule, idx) => (
                        <div
                            key={idx}
                            style={{
                                display: 'flex',
                                gap: 10,
                                alignItems: 'flex-start',
                                marginBottom: idx === protocol.exerciseRules.length - 1 ? 0 : 10,
                                paddingBottom: idx === protocol.exerciseRules.length - 1 ? 0 : 10,
                                borderBottom: idx === protocol.exerciseRules.length - 1 ? 'none' : '1px solid #dfd8c8',
                            }}
                        >
                            <RuleBadge type={rule.type} color={rule.color} />
                            <span style={{ color: 'var(--text-main)' }}>{rule.text}</span>
                        </div>
                    ))}
                </Card>
                </CollapsibleSection>
            </div>
        </div>
    )
}
