import { useState, useEffect, useMemo } from 'react'
import Card from '../../components/common/Card'
import RuleBadge from '../../components/common/RuleBadge'
import BrandLogo from '../../components/common/BrandLogo'
import { getProtocolData } from '../../services/protocolEngine'
import { generateAutomatedNutritionPlan } from '../../services/clinicalPlanEngine'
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
    const [telemetry, setTelemetry] = useState<BiometricTelemetry>(wearableService.getLatestTelemetry())
    const [connectedDevices, setConnectedDevices] = useState<WearableDevice[]>(wearableService.getConnectedDevices())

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
                        <h1 style={{ fontSize: 20 }}>NutReBirth Hub</h1>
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
                {/* Real-time Wearable Biometrics Ticker Pill */}
                {activeDevice && (
                    <div
                        style={{
                            background: '#f8fafc',
                            border: '1px solid #cbd5e1',
                            borderRadius: 12,
                            padding: '8px 12px',
                            marginBottom: 14,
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
                )}

                {/* 1. Weekly Check-In Trigger Card */}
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
                            background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.12), rgba(0, 212, 255, 0.08))',
                            border: '1px solid rgba(0, 255, 136, 0.35)',
                            borderRadius: 14,
                            padding: '12px 14px',
                            marginBottom: 16,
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
                                color: 'var(--accent-green)',
                                textTransform: 'uppercase',
                                padding: '6px 10px',
                                background: 'rgba(0, 255, 136, 0.15)',
                                borderRadius: 8,
                                border: '1px solid var(--accent-green)',
                            }}
                        >
                            View →
                        </span>
                    </div>
                )}

                {/* 2. Refeed State Banner & Toggle */}
                {refeedActive && refeedTargets && (
                    <div
                        style={{
                            background: isRefeedDay
                                ? 'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(41, 98, 255, 0.2))'
                                : '#161b22',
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

                <div className="db-badge">
                    🩺 Coach: {assignedCoachName} {effectiveTargets.coachApproved ? '• ✓ Coach Approved' : '• Mifflin–St Jeor Active'}
                </div>

                {effectiveTargets.coachNote && (
                    <div
                        style={{
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                            borderRadius: 10,
                            padding: '8px 12px',
                            marginBottom: 12,
                            fontSize: 11,
                            color: 'var(--accent-blue)',
                            fontWeight: 600,
                        }}
                    >
                        💬 <strong>{assignedCoachName}:</strong> {effectiveTargets.coachNote}
                    </div>
                )}

                {/* Daily Targets & Mifflin-St Jeor Metabolic Breakdown Card */}
                <Card gradient borderColor="var(--accent-cyan)" style={{ marginBottom: 20 }}>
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

                {/* Today's Nutrition Plan (Live Filtered from 56-Food Master DB) */}
                <div className="section-title">
                    {isRefeedDay ? "Today's Nutrition Plan (Refeed Gram Weights)" : "Today's Personalized Meal Plan"}
                </div>
                <div style={{ marginBottom: 20 }}>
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

                {/* Today's Workout Plan */}
                <div className="section-title">Today's Workout Plan</div>
                <div style={{ marginBottom: 20 }}>
                    {protocol.workoutPlans.map((w, idx) => (
                        <div
                            key={idx}
                            className="card"
                            style={{
                                padding: '14px',
                                marginBottom: 10,
                                borderLeft: '3px solid var(--accent-green)',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                <div style={{ fontSize: 14, fontWeight: 700 }}>{w.name}</div>
                                <div
                                    style={{
                                        fontSize: 10,
                                        background: 'rgba(0, 255, 136, 0.1)',
                                        color: 'var(--accent-green)',
                                        padding: '3px 8px',
                                        borderRadius: 6,
                                        fontWeight: 800,
                                        flexShrink: 0,
                                    }}
                                >
                                    {w.sets}
                                </div>
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.4 }}>
                                {w.notes}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Applied AI Rules (The "Why") */}
                <div className="section-title">Applied AI Rules (The &quot;Why&quot;)</div>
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
                                borderBottom: idx === protocol.nutritionRules.length - 1 ? 'none' : '1px solid #1f2937',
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
                                borderBottom: idx === protocol.exerciseRules.length - 1 ? 'none' : '1px solid #1f2937',
                            }}
                        >
                            <RuleBadge type={rule.type} color={rule.color} />
                            <span style={{ color: 'var(--text-main)' }}>{rule.text}</span>
                        </div>
                    ))}
                </Card>
            </div>
        </div>
    )
}
