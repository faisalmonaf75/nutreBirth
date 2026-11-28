import { useState } from 'react'
import Card from '../common/Card'
import Button from '../common/Button'
import ViewHeader from '../common/ViewHeader'
import type { AutomatedNutritionPlanResult } from '../../services/clinicalPlanEngine'

interface AutomatedPlanViewProps {
    plan: AutomatedNutritionPlanResult
    onBack: () => void
    onAdoptPlan?: () => void
    onRetakeAssessment?: () => void
}

export default function AutomatedPlanView({
    plan,
    onBack,
    onAdoptPlan,
    onRetakeAssessment,
}: AutomatedPlanViewProps) {
    const [selectedTab, setSelectedTab] = useState<'meals' | 'micros' | 'clinical'>('meals')
    const [adoptedSuccess, setAdoptedSuccess] = useState(false)

    const {
        clientSummary,
        achievedDailyMacros,
        micronutrientReport,
        micronutrientRdaCompliance,
        meals,
        clinicalAlerts,
        antioxidantHighlights,
    } = plan

    const handleAdopt = () => {
        setAdoptedSuccess(true)
        if (onAdoptPlan) {
            onAdoptPlan()
        }
        setTimeout(() => setAdoptedSuccess(false), 3500)
    }

    const macroMatch = (achieved: number, target: number) => {
        const pct = Math.round((achieved / (target || 1)) * 100)
        return `${pct}%`
    }

    return (
        <div className="view-container no-nav" style={{ paddingBottom: 40 }}>
            <ViewHeader title="Automated Nutrition Plan" onBack={onBack} />

            <div className="content">
                {/* 1. Assessment Banner */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.14), rgba(0, 255, 136, 0.08))',
                        border: '1px solid rgba(0, 212, 255, 0.35)',
                        borderRadius: 16,
                        padding: '18px 16px',
                        marginBottom: 16,
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <span
                                    style={{
                                        fontSize: 10,
                                        fontWeight: 800,
                                        color: 'var(--accent-cyan)',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.6px',
                                    }}
                                >
                                    🎯 Assessment Protocol For:
                                </span>
                                {clientSummary.fullName && (
                                    <span style={{ fontSize: 13, fontWeight: 900, color: 'var(--text-main)' }}>
                                        {clientSummary.fullName}
                                    </span>
                                )}
                            </div>

                            <h2 style={{ fontSize: 17, fontWeight: 900, margin: '2px 0 4px', color: 'var(--text-main)' }}>
                                {clientSummary.goalLabel}
                            </h2>

                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                BMR: <strong style={{ color: 'var(--text-main)' }}>{clientSummary.bmr} kcal</strong> • PAL: <strong style={{ color: 'var(--accent-green)' }}>{clientSummary.activityMultiplier}x</strong> • TDEE: <strong style={{ color: 'var(--accent-cyan)' }}>{clientSummary.tdee} kcal</strong> • {clientSummary.dietaryPreference.toUpperCase()}
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>
                                Mifflin-St Jeor: {clientSummary.bmrFormulaDetail}
                            </div>
                        </div>

                        {onRetakeAssessment && (
                            <button
                                type="button"
                                onClick={onRetakeAssessment}
                                style={{
                                    background: '#e2e8f0',
                                    border: '1px solid var(--border-color)',
                                    color: 'var(--text-main)',
                                    padding: '6px 10px',
                                    borderRadius: 8,
                                    fontSize: 10,
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                }}
                            >
                                ⚙ Recalibrate
                            </button>
                        )}
                    </div>

                    {/* Meta Indicators: Commitment, Hydration & Allergies */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                        {clientSummary.commitmentScale && (
                            <span
                                style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                    background: 'rgba(0, 212, 255, 0.15)',
                                    border: '1px solid var(--accent-cyan)',
                                    color: 'var(--accent-cyan)',
                                }}
                            >
                                ⚡ Commitment: {clientSummary.commitmentScale}/10
                            </span>
                        )}

                        <span
                            style={{
                                fontSize: 10,
                                fontWeight: 700,
                                padding: '3px 8px',
                                borderRadius: 6,
                                background: 'rgba(0, 255, 136, 0.12)',
                                border: '1px solid rgba(0, 255, 136, 0.3)',
                                color: 'var(--accent-green)',
                            }}
                        >
                            💧 Hydration Target: {clientSummary.waterIntakeTarget}
                        </span>

                        {clientSummary.allergiesApplied && clientSummary.allergiesApplied.length > 0 && (
                            clientSummary.allergiesApplied.map(a => (
                                <span
                                    key={a}
                                    style={{
                                        fontSize: 10,
                                        fontWeight: 700,
                                        padding: '3px 8px',
                                        borderRadius: 6,
                                        background: 'rgba(239, 68, 68, 0.15)',
                                        border: '1px solid rgba(239, 68, 68, 0.35)',
                                        color: '#ff8585',
                                    }}
                                >
                                    🛡️ {a} Excluded
                                </span>
                            ))
                        )}
                    </div>

                    {/* Active Clinical Safeguard Badges */}
                    {clientSummary.activeConditions && clientSummary.activeConditions.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                            {clientSummary.activeConditions.map((cond) => (
                                <span
                                    key={cond}
                                    style={{
                                        fontSize: 9,
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                        padding: '3px 8px',
                                        borderRadius: 6,
                                        background: '#fef2f2',
                                        border: '1px solid var(--accent-pink)',
                                        color: 'var(--accent-pink)',
                                    }}
                                >
                                    ● {cond.replace('_', ' ')} protocol active
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* 2. Target vs Achieved Macros Grid */}
                <Card style={{ marginBottom: 16, padding: '14px' }}>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 10,
                            fontSize: 11,
                            fontWeight: 800,
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                        }}
                    >
                        <span>Daily Energy & Macros</span>
                        <span style={{ color: 'var(--accent-green)' }}>
                            {macroMatch(achievedDailyMacros.calories, clientSummary.dailyTargetCalories)} of Calorie Target
                        </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center' }}>
                        {/* Calories */}
                        <div style={{ background: '#ffffff', padding: '10px 4px', borderRadius: 10 }}>
                            <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--accent-cyan)' }}>
                                {achievedDailyMacros.calories}
                            </div>
                            <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                Cals / {clientSummary.dailyTargetCalories}
                            </div>
                        </div>

                        {/* Protein */}
                        <div style={{ background: '#ffffff', padding: '10px 4px', borderRadius: 10 }}>
                            <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--accent-green)' }}>
                                {achievedDailyMacros.proteinG}g
                            </div>
                            <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                Protein / {clientSummary.macroTargets.proteinG}g
                            </div>
                        </div>

                        {/* Carbs */}
                        <div style={{ background: '#ffffff', padding: '10px 4px', borderRadius: 10 }}>
                            <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--accent-yellow)' }}>
                                {achievedDailyMacros.carbsG}g
                            </div>
                            <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                Carbs / {clientSummary.macroTargets.carbsG}g
                            </div>
                        </div>

                        {/* Fats */}
                        <div style={{ background: '#ffffff', padding: '10px 4px', borderRadius: 10 }}>
                            <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--accent-pink)' }}>
                                {achievedDailyMacros.fatG}g
                            </div>
                            <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                Fat / {clientSummary.macroTargets.fatG}g
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 10, paddingTop: 8, borderTop: '1px solid #e2e8f0' }}>
                        <span>Total Dietary Fiber: <strong style={{ color: 'var(--text-main)' }}>{achievedDailyMacros.fiberG}g</strong></span>
                        <span>Sodium: <strong style={{ color: 'var(--text-main)' }}>{micronutrientReport.sodiumMg} mg</strong> (Low Sodium)</span>
                    </div>
                </Card>

                {/* Sub-Tabs: Meals vs Micronutrients vs Clinical Rules */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
                    {(['meals', 'micros', 'clinical'] as const).map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setSelectedTab(tab)}
                            style={{
                                flex: 1,
                                padding: '8px 4px',
                                borderRadius: 10,
                                border: selectedTab === tab ? '1px solid var(--accent-cyan)' : '1px solid #e2e8f0',
                                background: selectedTab === tab ? 'rgba(0, 212, 255, 0.15)' : '#ffffff',
                                color: selectedTab === tab ? 'var(--accent-cyan)' : 'var(--text-muted)',
                                fontSize: 11,
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                cursor: 'pointer',
                            }}
                        >
                            {tab === 'meals' ? '🥗 5 Meals' : tab === 'micros' ? '🧪 Micronutrients' : '🛡️ Safety Notes'}
                        </button>
                    ))}
                </div>

                {/* TAB 1: MEALS */}
                {selectedTab === 'meals' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {meals.map((meal) => (
                            <Card key={meal.name} style={{ margin: 0, padding: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span style={{ fontSize: 20 }}>{meal.icon}</span>
                                        <div>
                                            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-main)' }}>
                                                {meal.name}
                                            </div>
                                            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                                                {meal.time}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--accent-cyan)' }}>
                                            {meal.totalCalories} kcal
                                        </div>
                                        <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>
                                            P: {meal.totalProtein}g | C: {meal.totalCarbs}g | F: {meal.totalFat}g
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {meal.items.map((item) => (
                                        <div
                                            key={item.foodName}
                                            style={{
                                                background: '#f8fafc',
                                                border: '1px solid #f1f5f9',
                                                borderRadius: 8,
                                                padding: '8px 10px',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-main)' }}>
                                                    {item.foodName}
                                                </div>
                                                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                                                    {item.servingGrams}g portion • {item.calories} kcal
                                                </div>
                                                {item.clinicalNote && (
                                                    <div style={{ fontSize: 9, color: 'var(--accent-cyan)', marginTop: 2, fontStyle: 'italic' }}>
                                                        💡 {item.clinicalNote}
                                                    </div>
                                                )}
                                                {item.keyAntioxidant && (
                                                    <div style={{ fontSize: 9, color: '#f472b6', marginTop: 1 }}>
                                                        ✨ {item.keyAntioxidant}
                                                    </div>
                                                )}
                                            </div>

                                            <div style={{ textAlign: 'right', fontSize: 10, color: 'var(--text-muted)', minWidth: 65 }}>
                                                <div>P: <strong style={{ color: 'var(--text-main)' }}>{item.protein}g</strong></div>
                                                <div>C: <strong style={{ color: 'var(--text-main)' }}>{item.carbs}g</strong></div>
                                                <div>F: <strong style={{ color: 'var(--text-main)' }}>{item.fat}g</strong></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* TAB 2: MICRONUTRIENTS & RDA */}
                {selectedTab === 'micros' && (
                    <Card style={{ margin: 0, padding: '16px' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 12 }}>
                            Clinical Micronutrient Breakdown & RDA Compliance
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {[
                                { name: 'Calcium', achieved: `${micronutrientReport.calciumMg} mg`, rdaPct: micronutrientRdaCompliance.calciumPercent, target: '1000 mg' },
                                { name: 'Iron', achieved: `${micronutrientReport.ironMg} mg`, rdaPct: micronutrientRdaCompliance.ironPercent, target: '18 mg' },
                                { name: 'Magnesium', achieved: `${micronutrientReport.magnesiumMg} mg`, rdaPct: micronutrientRdaCompliance.magnesiumPercent, target: '400 mg' },
                                { name: 'Zinc', achieved: `${micronutrientReport.zincMg} mg`, rdaPct: micronutrientRdaCompliance.zincPercent, target: '11 mg' },
                                { name: 'Vitamin C', achieved: `${micronutrientReport.vitCMg} mg`, rdaPct: micronutrientRdaCompliance.vitCPercent, target: '90 mg' },
                                { name: 'Vitamin B12', achieved: `${micronutrientReport.vitB12Ug} µg`, rdaPct: micronutrientRdaCompliance.vitB12Percent, target: '2.4 µg' },
                                { name: 'Folate (B9)', achieved: `${micronutrientReport.vitB9Ug} µg`, rdaPct: micronutrientRdaCompliance.folatePercent, target: '400 µg' },
                                { name: 'Vitamin A', achieved: `${micronutrientReport.vitAUg} µg`, rdaPct: Math.round((micronutrientReport.vitAUg / 900) * 100), target: '900 µg' },
                            ].map((micro) => (
                                <div key={micro.name}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{micro.name}</span>
                                        <span style={{ color: micro.rdaPct >= 100 ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                                            {micro.achieved} ({micro.rdaPct}% RDA)
                                        </span>
                                    </div>
                                    <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                                        <div
                                            style={{
                                                height: '100%',
                                                width: `${Math.min(100, micro.rdaPct)}%`,
                                                background: micro.rdaPct >= 100 ? 'var(--accent-green)' : micro.rdaPct >= 70 ? 'var(--accent-yellow)' : 'var(--accent-pink)',
                                                borderRadius: 3,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Functional Phytochemicals */}
                        <div style={{ marginTop: 20 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--accent-cyan)', marginBottom: 8 }}>
                                🌿 Key Antioxidants & Phytochemicals Included:
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {antioxidantHighlights.map((ao) => (
                                    <span
                                        key={ao}
                                        style={{
                                            fontSize: 9,
                                            fontWeight: 700,
                                            padding: '4px 8px',
                                            borderRadius: 6,
                                            background: 'rgba(255, 64, 129, 0.12)',
                                            border: '1px solid rgba(255, 64, 129, 0.3)',
                                            color: 'var(--text-main)',
                                        }}
                                    >
                                        {ao}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </Card>
                )}

                {/* TAB 3: CLINICAL SAFETY NOTES */}
                {selectedTab === 'clinical' && (
                    <Card style={{ margin: 0, padding: '16px' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 12 }}>
                            Clinical Suitability & Maximum Intake Rules
                        </div>

                        {clinicalAlerts.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                                {clinicalAlerts.map((alert, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            background: 'rgba(0, 212, 255, 0.08)',
                                            border: '1px solid rgba(0, 212, 255, 0.25)',
                                            borderRadius: 8,
                                            padding: '10px 12px',
                                            fontSize: 11,
                                            color: 'var(--text-main)',
                                            lineHeight: 1.4,
                                        }}
                                    >
                                        {alert}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>
                                No specific medical contraindications reported. General wellness constraints applied.
                            </div>
                        )}

                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--accent-green)', marginTop: 14, marginBottom: 8 }}>
                            📚 Evidence-Based Research Protocols Applied
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                            {clientSummary.researchProtocolsApplied.map((proto, idx) => (
                                <div key={idx} style={{ fontSize: 11, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <span style={{ color: 'var(--accent-green)' }}>✓</span>
                                    <span>{proto}</span>
                                </div>
                            ))}
                        </div>

                        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            All portions in this plan were algorithmically cross-referenced against the clinical database maximum allowable grams for Thyroid, Blood Pressure, Senior care, Cholesterol, and Diabetes.
                        </div>
                    </Card>
                )}

                {/* Adopt Plan Button */}
                <div style={{ marginTop: 20 }}>
                    {adoptedSuccess && (
                        <div
                            style={{
                                background: 'rgba(0, 255, 136, 0.15)',
                                border: '1px solid var(--accent-green)',
                                borderRadius: 10,
                                padding: '10px',
                                textAlign: 'center',
                                color: 'var(--accent-green)',
                                fontSize: 12,
                                fontWeight: 800,
                                marginBottom: 10,
                            }}
                        >
                            ✓ Plan successfully adopted! Synced to your active dashboard.
                        </div>
                    )}
                    <Button variant="primary" onClick={handleAdopt}>
                        Adopt This Plan as Active Protocol
                    </Button>
                </div>
            </div>
        </div>
    )
}
