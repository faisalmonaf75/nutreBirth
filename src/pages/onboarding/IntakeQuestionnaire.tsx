import React, { useState, useEffect } from 'react'
import ViewHeader from '../../components/common/ViewHeader'
import Button from '../../components/common/Button'
import { StyledInput, StyledSelect } from '../../components/common/StyledInput'
import type { IntakeDiagnostics, HealthCondition } from '../../types'

interface IntakeQuestionnaireProps {
    initialData?: IntakeDiagnostics
    onSubmit: (data: IntakeDiagnostics) => void
    onBack?: () => void
}

export default function IntakeQuestionnaire({ initialData, onSubmit, onBack }: IntakeQuestionnaireProps) {
    const [step, setStep] = useState<number>(1)
    const totalSteps = 5

    // Step 1: Biometrics & Identity (Q1 - Q4)
    const [fullName, setFullName] = useState<string>(initialData?.fullName ?? 'faisalmonaf75')
    const [dob, setDob] = useState<string>(initialData?.dob ?? '1995-06-15')
    const [age, setAge] = useState<number>(initialData?.age ?? 29)
    const [sex, setSex] = useState<'Male' | 'Female'>(initialData?.sex ?? 'Male')
    
    // Weight with unit toggle
    const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg')
    const [weightVal, setWeightVal] = useState<number>(initialData?.weightKg ?? 76)
    
    // Height with unit toggle
    const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm')
    const [heightCm, setHeightCm] = useState<number>(initialData?.heightCm ?? 178)
    const [heightFt, setHeightFt] = useState<number>(5)
    const [heightIn, setHeightIn] = useState<number>(10)

    // Step 2: Goal & Commitment (Q5, Q6, Q17)
    const [primaryNutritionGoal, setPrimaryNutritionGoal] = useState<string>(
        initialData?.primaryNutritionGoal ?? 'Weight Loss (Fat Reduction)'
    )
    const [commitmentScale, setCommitmentScale] = useState<number>(initialData?.commitmentScale ?? 9)
    const [foodTrackingMethod, setFoodTrackingMethod] = useState<string>(
        initialData?.foodTrackingMethod ?? 'Logging on an app (e.g., MyFitnessPal)'
    )

    // Step 3: Medical History & Allergies (Q7 - Q10)
    const [healthConditions, setHealthConditions] = useState<HealthCondition[]>(
        initialData?.healthConditions ?? []
    )
    const [medicalConditionsText, setMedicalConditionsText] = useState<string>(
        initialData?.medicalConditionsText ?? ''
    )
    const [medications, setMedications] = useState<string>(
        initialData?.medications ?? 'Omega-3 (1000mg), Vitamin D3 (2000IU daily)'
    )
    const [allergies, setAllergies] = useState<string[]>(initialData?.allergies ?? ['None'])
    const [otherAllergies, setOtherAllergies] = useState<string>(initialData?.otherAllergies ?? '')

    // Step 4: Physical Regimen & Hydration (Q11 - Q13, Q18)
    const [activityLevel, setActivityLevel] = useState<string>(
        initialData?.activityLevel ?? 'Moderately Active (Moderate exercise 3-5 days/week)'
    )
    const [exerciseDaysPerWeek, setExerciseDaysPerWeek] = useState<number>(initialData?.exerciseDaysPerWeek ?? 4)
    const [exerciseTypes, setExerciseTypes] = useState<string[]>(
        initialData?.exerciseTypes ?? ['Strength Training/Weightlifting', 'Cardio (Running, Cycling, Swimming)']
    )
    const [waterIntake, setWaterIntake] = useState<string>(initialData?.waterIntake ?? '3.0 Liters / ~12 glasses')

    // Step 5: Habits & Circadian Rhythm (Q14 - Q16, Q19)
    const [dietaryHabitsRating, setDietaryHabitsRating] = useState<number>(initialData?.dietaryHabitsRating ?? 4)
    const [consumptionFrequency, setConsumptionFrequency] = useState<{
        fastFood: string
        sugaryBeverages: string
        processedSnacks: string
        alcohol: string
    }>(
        initialData?.consumptionFrequency ?? {
            fastFood: '1-2 Times',
            sugaryBeverages: '0 Times',
            processedSnacks: '1-2 Times',
            alcohol: '0 Times',
        }
    )
    const [wakeUpTime, setWakeUpTime] = useState<string>(initialData?.wakeUpTime ?? '6:00 AM - 8:00 AM')
    const [bedtime, setBedtime] = useState<string>(initialData?.bedtime ?? '10:00 PM - Midnight')
    const [culturalRestrictions, setCulturalRestrictions] = useState<string>(
        initialData?.culturalRestrictions ?? 'None'
    )
    const [dietaryPreference, setDietaryPreference] = useState<string>(initialData?.dietaryPreference ?? 'omnivore')

    // Auto-calculate age from DOB
    useEffect(() => {
        if (dob) {
            const birth = new Date(dob)
            const now = new Date()
            let calculatedAge = now.getFullYear() - birth.getFullYear()
            const m = now.getMonth() - birth.getMonth()
            if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
                calculatedAge--
            }
            if (calculatedAge > 0 && calculatedAge < 120) {
                setAge(calculatedAge)
            }
        }
    }, [dob])

    // Weight helper
    const currentWeightKg = Math.round(weightUnit === 'lbs' ? weightVal * 0.453592 : weightVal)

    // Height helper
    const currentHeightCm = Math.round(
        heightUnit === 'ft' ? (heightFt * 12 + heightIn) * 2.54 : heightCm
    )

    // Live BMI
    const bmi = (currentWeightKg / Math.pow(currentHeightCm / 100, 2)).toFixed(1)

    // Autofill Sample Assessment
    const handleAutofillSample = () => {
        setFullName('faisalmonaf75')
        setDob('1995-06-15')
        setAge(29)
        setSex('Male')
        setWeightUnit('kg')
        setWeightVal(76)
        setHeightUnit('cm')
        setHeightCm(178)
        setPrimaryNutritionGoal('Weight Loss (Fat Reduction)')
        setCommitmentScale(9)
        setFoodTrackingMethod('Logging on an app (e.g., MyFitnessPal)')
        setHealthConditions([])
        setMedicalConditionsText('Mild occasional acid reflux; no diagnosed chronic illness.')
        setMedications('Omega-3 fish oil (1000mg), Vitamin D3 (2000IU)')
        setAllergies(['None'])
        setOtherAllergies('')
        setActivityLevel('Moderately Active (Moderate exercise 3-5 days/week)')
        setExerciseDaysPerWeek(4)
        setExerciseTypes(['Strength Training/Weightlifting', 'Cardio (Running, Cycling, Swimming)'])
        setWaterIntake('3.0 Liters (~12 glasses)')
        setDietaryHabitsRating(4)
        setConsumptionFrequency({
            fastFood: '1-2 Times',
            sugaryBeverages: '0 Times',
            processedSnacks: '1-2 Times',
            alcohol: '0 Times',
        })
        setWakeUpTime('6:00 AM - 8:00 AM')
        setBedtime('10:00 PM - Midnight')
        setCulturalRestrictions('None')
        setDietaryPreference('omnivore')
    }

    // Toggle Condition
    const toggleCondition = (cond: HealthCondition) => {
        setHealthConditions((prev) =>
            prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
        )
    }

    // Toggle Allergy
    const toggleAllergy = (allergy: string) => {
        if (allergy === 'None') {
            setAllergies(['None'])
            return
        }
        const filtered = allergies.filter((a) => a !== 'None')
        if (filtered.includes(allergy)) {
            const next = filtered.filter((a) => a !== allergy)
            setAllergies(next.length ? next : ['None'])
        } else {
            setAllergies([...filtered, allergy])
        }
    }

    // Toggle Exercise Type
    const toggleExerciseType = (type: string) => {
        if (type === 'None') {
            setExerciseTypes(['None'])
            return
        }
        const filtered = exerciseTypes.filter((t) => t !== 'None')
        if (filtered.includes(type)) {
            const next = filtered.filter((t) => t !== type)
            setExerciseTypes(next.length ? next : ['None'])
        } else {
            setExerciseTypes([...filtered, type])
        }
    }

    const handleFinalSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        const finalConditions = [...healthConditions]
        if (age >= 60 && !finalConditions.includes('senior')) {
            finalConditions.push('senior')
        }

        // Map primary goal to code
        let mappedGoal: 'lose_fat' | 'build_muscle' | 'maintain' | 'recomp' = 'lose_fat'
        if (primaryNutritionGoal.includes('Muscle Gain')) mappedGoal = 'build_muscle'
        else if (primaryNutritionGoal.includes('General Health') || primaryNutritionGoal.includes('Energy')) mappedGoal = 'maintain'
        else if (primaryNutritionGoal.includes('Digestive')) mappedGoal = 'recomp'

        onSubmit({
            fullName,
            dob,
            age,
            sex,
            weightKg: currentWeightKg,
            heightCm: currentHeightCm,
            primaryGoal: mappedGoal,
            primaryNutritionGoal,
            commitmentScale,
            healthConditions: finalConditions,
            medicalConditionsText,
            medications,
            allergies,
            otherAllergies,
            activityLevel,
            exerciseDaysPerWeek,
            exerciseTypes,
            dietaryHabitsRating,
            consumptionFrequency,
            wakeUpTime,
            bedtime,
            foodTrackingMethod,
            waterIntake,
            culturalRestrictions,
            dietaryPreference,
            avgSleep: bedtime.includes('Midnight') ? '7-8 Hours' : '8+ Hours',
            stressMood: 'Optimal / Manageable',
            jointLimitations: ['None / Healthy'],
            wearables: ['Apple Watch', 'Fitbit'],
        })
    }

    const nextStep = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setStep((s) => Math.min(totalSteps, s + 1))
    }
    const prevStep = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setStep((s) => Math.max(1, s - 1))
    }

    return (
        <div className="view-container no-nav" style={{ paddingBottom: 40, background: '#0b0f19' }}>
            <ViewHeader
                title="Client Nutrition Assessment"
                onBack={step === 1 ? onBack : prevStep}
                rightElement={
                    <button
                        type="button"
                        onClick={handleAutofillSample}
                        style={{
                            background: 'rgba(0, 212, 255, 0.1)',
                            border: '1px solid rgba(0, 212, 255, 0.3)',
                            color: 'var(--accent-cyan)',
                            borderRadius: 8,
                            padding: '5px 9px',
                            fontSize: 10,
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        ⚡ Fill Demo Data
                    </button>
                }
            />

            <div className="content">
                {/* Step Progress Bar */}
                <div style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                            Step {step} of {totalSteps}: {
                                step === 1 ? 'Core Biometrics (Q1-Q4)' :
                                step === 2 ? 'Goal & Commitment (Q5-Q6, Q17)' :
                                step === 3 ? 'Medical & Allergies (Q7-Q10)' :
                                step === 4 ? 'Physical Regimen (Q11-Q13, Q18)' :
                                'Habits & Circadian Rhythms (Q14-Q16, Q19)'
                            }
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>
                            {Math.round((step / totalSteps) * 100)}% Complete
                        </span>
                    </div>

                    <div style={{ height: 6, background: 'rgba(255, 255, 255, 0.08)', borderRadius: 3, overflow: 'hidden' }}>
                        <div
                            style={{
                                height: '100%',
                                width: `${(step / totalSteps) * 100}%`,
                                background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-green))',
                                borderRadius: 3,
                                transition: 'width 0.3s ease',
                            }}
                        />
                    </div>
                </div>

                {/* ========================================================================= */}
                {/* STEP 1: Biometrics & Identity (Q1 - Q4) */}
                {/* ========================================================================= */}
                {step === 1 && (
                    <div>
                        <div className="section-title" style={{ marginTop: 0 }}>
                            1. Personal Identity & Biometrics
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                            Baseline physiological metrics used for Mifflin-St Jeor basal metabolic calibration.
                        </p>

                        {/* Q1: Full Name */}
                        <StyledInput
                            label="1. Full Name"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Alex Mercer"
                            required
                        />

                        {/* Q2: DOB & Age */}
                        <div className="grid-2">
                            <StyledInput
                                label="2. Date of Birth"
                                type="date"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                                required
                            />

                            <div>
                                <label className="input-label" style={{ display: 'block', marginBottom: 6 }}>
                                    Biological Sex
                                </label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                    {(['Male', 'Female'] as const).map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => setSex(s)}
                                            style={{
                                                padding: '10px 0',
                                                borderRadius: 10,
                                                border: sex === s ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                                                background: sex === s ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255,255,255,0.03)',
                                                color: sex === s ? '#fff' : 'var(--text-muted)',
                                                fontWeight: 700,
                                                fontSize: 13,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            {s === 'Male' ? '👨 Male' : '👩 Female'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Q3: Weight */}
                        <div style={{ marginTop: 6, marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                <label className="input-label">3. Current Weight</label>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (weightUnit === 'lbs') {
                                                setWeightVal(Math.round(weightVal * 0.453592))
                                                setWeightUnit('kg')
                                            }
                                        }}
                                        style={{
                                            padding: '3px 8px',
                                            borderRadius: 6,
                                            border: 'none',
                                            fontSize: 10,
                                            fontWeight: 700,
                                            background: weightUnit === 'kg' ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.08)',
                                            color: weightUnit === 'kg' ? '#0b0f19' : 'var(--text-muted)',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        KG
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (weightUnit === 'kg') {
                                                setWeightVal(Math.round(weightVal * 2.20462))
                                                setWeightUnit('lbs')
                                            }
                                        }}
                                        style={{
                                            padding: '3px 8px',
                                            borderRadius: 6,
                                            border: 'none',
                                            fontSize: 10,
                                            fontWeight: 700,
                                            background: weightUnit === 'lbs' ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.08)',
                                            color: weightUnit === 'lbs' ? '#0b0f19' : 'var(--text-muted)',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        LBS
                                    </button>
                                </div>
                            </div>
                            <StyledInput
                                type="number"
                                value={weightVal}
                                onChange={(e) => setWeightVal(Number(e.target.value))}
                                placeholder={weightUnit === 'kg' ? 'e.g. 75' : 'e.g. 165'}
                                required
                            />
                        </div>

                        {/* Q4: Height */}
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                <label className="input-label">4. Height</label>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button
                                        type="button"
                                        onClick={() => setHeightUnit('cm')}
                                        style={{
                                            padding: '3px 8px',
                                            borderRadius: 6,
                                            border: 'none',
                                            fontSize: 10,
                                            fontWeight: 700,
                                            background: heightUnit === 'cm' ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.08)',
                                            color: heightUnit === 'cm' ? '#0b0f19' : 'var(--text-muted)',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        CM
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setHeightUnit('ft')}
                                        style={{
                                            padding: '3px 8px',
                                            borderRadius: 6,
                                            border: 'none',
                                            fontSize: 10,
                                            fontWeight: 700,
                                            background: heightUnit === 'ft' ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.08)',
                                            color: heightUnit === 'ft' ? '#0b0f19' : 'var(--text-muted)',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        FT / IN
                                    </button>
                                </div>
                            </div>

                            {heightUnit === 'cm' ? (
                                <StyledInput
                                    type="number"
                                    value={heightCm}
                                    onChange={(e) => setHeightCm(Number(e.target.value))}
                                    placeholder="e.g. 175"
                                    required
                                />
                            ) : (
                                <div className="grid-2">
                                    <StyledInput
                                        label="Feet"
                                        type="number"
                                        value={heightFt}
                                        onChange={(e) => setHeightFt(Number(e.target.value))}
                                        placeholder="5"
                                    />
                                    <StyledInput
                                        label="Inches"
                                        type="number"
                                        value={heightIn}
                                        onChange={(e) => setHeightIn(Number(e.target.value))}
                                        placeholder="10"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Live BMI & Age Indicator */}
                        <div
                            style={{
                                background: 'rgba(0, 212, 255, 0.08)',
                                border: '1px solid rgba(0, 212, 255, 0.25)',
                                borderRadius: 12,
                                padding: '12px 14px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginTop: 12,
                                marginBottom: 24,
                            }}
                        >
                            <div>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block' }}>CALCULATED BMI</span>
                                <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--accent-cyan)' }}>{bmi} kg/m²</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block' }}>CURRENT AGE</span>
                                <span style={{ fontSize: 18, fontWeight: 900, color: '#fff' }}>{age} Years</span>
                            </div>
                        </div>

                        <Button type="button" onClick={nextStep} style={{ width: '100%', fontWeight: 800 }}>
                            Continue to Goals & Commitment (Step 2) →
                        </Button>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* STEP 2: Primary Goal & Commitment (Q5, Q6, Q17) */}
                {/* ========================================================================= */}
                {step === 2 && (
                    <div>
                        <div className="section-title" style={{ marginTop: 0 }}>
                            2. Primary Goal & Tracking
                        </div>

                        {/* Q5: Primary Nutrition Goal */}
                        <label className="input-label" style={{ display: 'block', marginBottom: 10 }}>
                            5. Primary Nutrition Goal
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                            {[
                                { val: 'Weight Loss (Fat Reduction)', icon: '🔥', desc: 'Caloric deficit, high satiety index, visceral fat oxidation' },
                                { val: 'Muscle Gain/Body Toning', icon: '💪', desc: 'Hypertrophy caloric surplus with 1.8g/kg clinical protein' },
                                { val: 'Improved Energy Levels', icon: '⚡', desc: 'Low glycemic complex carbs & B-complex cellular energetics' },
                                { val: 'Better Digestive Health', icon: '🥗', desc: 'Prebiotics, fermented probiotics & diverse soluble fiber' },
                                { val: 'Manage a specific health condition (e.g., Diabetes, PCOS)', icon: '🩺', desc: 'Insulin-sensitizing minerals, glycemic clamp protocols' },
                                { val: 'General Health and Wellness', icon: '🌿', desc: 'Long-term longevity, cardiovascular & micronutrient optimization' },
                            ].map((g) => {
                                const selected = primaryNutritionGoal === g.val
                                return (
                                    <div
                                        key={g.val}
                                        onClick={() => setPrimaryNutritionGoal(g.val)}
                                        style={{
                                            background: selected ? 'rgba(0, 212, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                                            border: selected ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                                            borderRadius: 12,
                                            padding: '12px 14px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 12,
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <span style={{ fontSize: 24 }}>{g.icon}</span>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: 13, fontWeight: 800, color: selected ? 'var(--accent-cyan)' : '#fff' }}>
                                                {g.val}
                                            </div>
                                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                                                {g.desc}
                                            </div>
                                        </div>
                                        <span style={{ fontSize: 16, color: selected ? 'var(--accent-cyan)' : '#444' }}>
                                            {selected ? '●' : '○'}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Q6: Commitment Scale 1 to 10 */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <label className="input-label">
                                    6. Commitment to sustainable dietary changes
                                </label>
                                <span style={{ fontSize: 14, fontWeight: 900, color: 'var(--accent-cyan)' }}>
                                    {commitmentScale} / 10
                                </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4 }}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setCommitmentScale(num)}
                                        style={{
                                            padding: '8px 0',
                                            borderRadius: 8,
                                            border: commitmentScale === num ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                                            background: commitmentScale === num ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.03)',
                                            color: commitmentScale === num ? '#0b0f19' : 'var(--text-muted)',
                                            fontWeight: 800,
                                            fontSize: 12,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                                <span>1: Just exploring</span>
                                <span>10: 100% Dedicated</span>
                            </div>
                        </div>

                        {/* Q17: Food Tracking Method */}
                        <div style={{ marginBottom: 24 }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 8 }}>
                                17. How do you currently track your food intake?
                            </label>
                            <StyledSelect
                                value={foodTrackingMethod}
                                onChange={(e) => setFoodTrackingMethod(e.target.value)}
                            >
                                <option value="Logging on an app (e.g., MyFitnessPal)">📱 Logging on an app (e.g., MyFitnessPal)</option>
                                <option value="Journal/Notebook">📓 Journal / Notebook</option>
                                <option value="Mental tracking only">🧠 Mental tracking only</option>
                                <option value="I do not track my food intake">❌ I do not track my food intake</option>
                            </StyledSelect>
                        </div>

                        <div className="grid-2">
                            <Button type="button" variant="secondary" onClick={prevStep}>
                                ← Back
                            </Button>
                            <Button type="button" onClick={nextStep} style={{ fontWeight: 800 }}>
                                Next: Medical History →
                            </Button>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* STEP 3: Medical History & Allergies (Q7 - Q10) */}
                {/* ========================================================================= */}
                {step === 3 && (
                    <div>
                        <div className="section-title" style={{ marginTop: 0 }}>
                            3. Medical Conditions & Allergies
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
                            Direct clinical safeguards: Food contraindications and maximum safe gram allowances will be applied.
                        </p>

                        {/* Q7: Current Medical Conditions */}
                        <label className="input-label" style={{ display: 'block', marginBottom: 6 }}>
                            7. Diagnosed Medical Conditions / Health Profiles
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                            {[
                                { id: 'diabetes', label: 'Type 2 Diabetes / Prediabetes', icon: '🩺' },
                                { id: 'hypertension', label: 'High BP (Hypertension)', icon: '🫀' },
                                { id: 'thyroid', label: 'Thyroid / Hashimoto’s', icon: '🦋' },
                                { id: 'high_cholesterol', label: 'High Cholesterol / Lipids', icon: '🧈' },
                                { id: 'lactating', label: 'Lactating / Nursing Mother', icon: '🍼' },
                                { id: 'senior', label: 'Senior Citizen Care (60+)', icon: '👴' },
                            ].map((cond) => {
                                const selected = healthConditions.includes(cond.id as HealthCondition)
                                return (
                                    <div
                                        key={cond.id}
                                        onClick={() => toggleCondition(cond.id as HealthCondition)}
                                        style={{
                                            background: selected ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                                            border: selected ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                                            borderRadius: 10,
                                            padding: '8px 10px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            fontSize: 12,
                                            fontWeight: 700,
                                            color: selected ? '#fff' : 'var(--text-muted)',
                                        }}
                                    >
                                        <span>{cond.icon}</span>
                                        <span style={{ flex: 1 }}>{cond.label}</span>
                                        <span>{selected ? '✓' : '+'}</span>
                                    </div>
                                )
                            })}
                        </div>

                        <StyledInput
                            label="Additional Medical Conditions / Symptoms (Free Text)"
                            type="text"
                            value={medicalConditionsText}
                            onChange={(e) => setMedicalConditionsText(e.target.value)}
                            placeholder="e.g., PCOS, mild fatty liver, migraine, acid reflux"
                        />

                        {/* Q8: Medications & Supplements */}
                        <div style={{ marginBottom: 16 }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 6 }}>
                                8. Current Medications & Supplements (with dosages)
                            </label>
                            <textarea
                                value={medications}
                                onChange={(e) => setMedications(e.target.value)}
                                placeholder="e.g., Metformin 500mg, Thyroxine 50mcg, Vitamin D3 2000IU, Omega-3 1000mg"
                                rows={2}
                                style={{
                                    width: '100%',
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                    borderRadius: 10,
                                    color: '#fff',
                                    padding: '10px 12px',
                                    fontSize: 13,
                                    fontFamily: 'inherit',
                                    resize: 'none',
                                    outline: 'none',
                                }}
                            />
                        </div>

                        {/* Q9: Food Allergies */}
                        <div style={{ marginBottom: 14 }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 6 }}>
                                9. Food Allergies or Intolerances
                            </label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {[
                                    { label: 'None', icon: '✅' },
                                    { label: 'Gluten/Wheat', icon: '🌾' },
                                    { label: 'Dairy/Lactose', icon: '🥛' },
                                    { label: 'Nuts', icon: '🥜' },
                                    { label: 'Eggs', icon: '🥚' },
                                    { label: 'Soy', icon: '🫘' },
                                    { label: 'Shellfish', icon: '🦐' },
                                    { label: 'Other', icon: '⚠️' },
                                ].map((item) => {
                                    const active = allergies.includes(item.label)
                                    return (
                                        <button
                                            key={item.label}
                                            type="button"
                                            onClick={() => toggleAllergy(item.label)}
                                            style={{
                                                padding: '7px 12px',
                                                borderRadius: 20,
                                                border: active ? '1px solid #ef4444' : '1px solid rgba(255,255,255,0.1)',
                                                background: active ? 'rgba(239, 68, 68, 0.18)' : 'rgba(255,255,255,0.03)',
                                                color: active ? '#ff8585' : 'var(--text-muted)',
                                                fontWeight: 700,
                                                fontSize: 12,
                                                cursor: 'pointer',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 6,
                                            }}
                                        >
                                            <span>{item.icon}</span>
                                            <span>{item.label}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Q10: Other Allergies */}
                        {allergies.includes('Other') && (
                            <StyledInput
                                label="10. Specific allergy details (if Other selected)"
                                type="text"
                                value={otherAllergies}
                                onChange={(e) => setOtherAllergies(e.target.value)}
                                placeholder="e.g. Sesame, Mustard, Histamine sensitivity"
                            />
                        )}

                        <div className="grid-2" style={{ marginTop: 20 }}>
                            <Button type="button" variant="secondary" onClick={prevStep}>
                                ← Back
                            </Button>
                            <Button type="button" onClick={nextStep} style={{ fontWeight: 800 }}>
                                Next: Physical Regimen →
                            </Button>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* STEP 4: Physical Regimen & Hydration (Q11 - Q13, Q18) */}
                {/* ========================================================================= */}
                {step === 4 && (
                    <div>
                        <div className="section-title" style={{ marginTop: 0 }}>
                            4. Activity Level & Fitness
                        </div>

                        {/* Q11: Daily Activity Level */}
                        <div style={{ marginBottom: 18 }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 8 }}>
                                11. Typical Daily Activity Level
                            </label>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {[
                                    { val: 'Sedentary (Little or no exercise, desk job)', desc: 'Desk worker, < 4,000 steps/day (Multiplier 1.2)' },
                                    { val: 'Lightly Active (Light exercise 1-3 days/week)', desc: 'Occasional light walks, 4,000 - 7,000 steps (Multiplier 1.375)' },
                                    { val: 'Moderately Active (Moderate exercise 3-5 days/week)', desc: 'Regular training 3-5 days/week (Multiplier 1.55)' },
                                    { val: 'Very Active (Hard exercise 6-7 days/week)', desc: 'Daily rigorous workout regimen (Multiplier 1.725)' },
                                    { val: 'Extremely Active (Very hard exercise, physical job, or 2x training)', desc: 'Labor intensive occupation + competitive athletic training (Multiplier 1.9)' },
                                ].map((act) => {
                                    const selected = activityLevel === act.val
                                    return (
                                        <div
                                            key={act.val}
                                            onClick={() => setActivityLevel(act.val)}
                                            style={{
                                                background: selected ? 'rgba(0, 212, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                                                border: selected ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                                                borderRadius: 10,
                                                padding: '10px 12px',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <div style={{ fontSize: 13, fontWeight: 700, color: selected ? 'var(--accent-cyan)' : '#fff' }}>
                                                {act.val}
                                            </div>
                                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                                                {act.desc}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Q12: Exercise Days Per Week */}
                        <div style={{ marginBottom: 18 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                <label className="input-label">12. Exercise Days Per Week</label>
                                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--accent-cyan)' }}>
                                    {exerciseDaysPerWeek} Days / Week
                                </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4 }}>
                                {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => (
                                    <button
                                        key={d}
                                        type="button"
                                        onClick={() => setExerciseDaysPerWeek(d)}
                                        style={{
                                            padding: '8px 0',
                                            borderRadius: 8,
                                            border: exerciseDaysPerWeek === d ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                                            background: exerciseDaysPerWeek === d ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.03)',
                                            color: exerciseDaysPerWeek === d ? '#0b0f19' : 'var(--text-muted)',
                                            fontWeight: 800,
                                            fontSize: 12,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Q13: Exercise Types */}
                        <div style={{ marginBottom: 18 }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 6 }}>
                                13. Primary Exercise Types (Select all that apply)
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                                {[
                                    { label: 'Strength Training/Weightlifting', icon: '🏋️' },
                                    { label: 'Cardio (Running, Cycling, Swimming)', icon: '🚴' },
                                    { label: 'Yoga/Pilates', icon: '🧘' },
                                    { label: 'Team Sports', icon: '⚽' },
                                    { label: 'Walking', icon: '🚶' },
                                    { label: 'None', icon: '🛋️' },
                                ].map((type) => {
                                    const active = exerciseTypes.includes(type.label)
                                    return (
                                        <button
                                            key={type.label}
                                            type="button"
                                            onClick={() => toggleExerciseType(type.label)}
                                            style={{
                                                padding: '9px 10px',
                                                borderRadius: 10,
                                                border: active ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                                                background: active ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255,255,255,0.03)',
                                                color: active ? '#fff' : 'var(--text-muted)',
                                                fontWeight: 700,
                                                fontSize: 11,
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 6,
                                            }}
                                        >
                                            <span>{type.icon}</span>
                                            <span style={{ flex: 1 }}>{type.label}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Q18: Water Intake Per Day */}
                        <div style={{ marginBottom: 24 }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 6 }}>
                                18. Daily Water Intake (Approximate)
                            </label>
                            <StyledSelect
                                value={waterIntake}
                                onChange={(e) => setWaterIntake(e.target.value)}
                            >
                                <option value="< 1.5 Liters (< 6 glasses)">💧 Less than 1.5 Liters (&lt; 6 glasses)</option>
                                <option value="1.5 - 2.5 Liters (6 - 10 glasses)">💧 1.5 - 2.5 Liters (6 - 10 glasses)</option>
                                <option value="3.0 Liters / ~12 glasses">💧 3.0 Liters (~12 glasses) - Recommended</option>
                                <option value="3.5 - 4.5 Liters (14 - 18 glasses)">💧 3.5 - 4.5 Liters (14 - 18 glasses)</option>
                                <option value="5+ Liters (High athletic volume)">💧 5+ Liters (High athletic volume)</option>
                            </StyledSelect>
                        </div>

                        <div className="grid-2">
                            <Button type="button" variant="secondary" onClick={prevStep}>
                                ← Back
                            </Button>
                            <Button type="button" onClick={nextStep} style={{ fontWeight: 800 }}>
                                Next: Habits & Circadian →
                            </Button>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* STEP 5: Habits & Circadian Rhythm (Q14 - Q16, Q19) */}
                {/* ========================================================================= */}
                {step === 5 && (
                    <form onSubmit={handleFinalSubmit}>
                        <div className="section-title" style={{ marginTop: 0 }}>
                            5. Dietary Habits & Circadian Timings
                        </div>

                        {/* Q14: Rating of current dietary habits (1 to 5) */}
                        <div style={{ marginBottom: 18 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                <label className="input-label">14. Rating of current dietary habits</label>
                                <span style={{ fontSize: 13, fontWeight: 900, color: 'var(--accent-cyan)' }}>
                                    {dietaryHabitsRating} of 5 Stars
                                </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                                {[1, 2, 3, 4, 5].map((stars) => (
                                    <button
                                        key={stars}
                                        type="button"
                                        onClick={() => setDietaryHabitsRating(stars)}
                                        style={{
                                            padding: '10px 0',
                                            borderRadius: 10,
                                            border: dietaryHabitsRating === stars ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                                            background: dietaryHabitsRating === stars ? 'rgba(0, 212, 255, 0.18)' : 'rgba(255,255,255,0.03)',
                                            color: dietaryHabitsRating === stars ? 'var(--accent-cyan)' : 'var(--text-muted)',
                                            fontWeight: 800,
                                            fontSize: 14,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {'⭐'.repeat(stars)}
                                    </button>
                                ))}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                                <span>1 = Poor / Irregular</span>
                                <span>5 = Very Healthy & Consistent</span>
                            </div>
                        </div>

                        {/* Q15: Weekly Consumption Frequency Grid */}
                        <div style={{ marginBottom: 20 }}>
                            <label className="input-label" style={{ display: 'block', marginBottom: 6 }}>
                                15. Weekly Consumption Frequency
                            </label>

                            {[
                                { key: 'fastFood' as const, label: 'Fast Food / Takeout Meals 🍔' },
                                { key: 'sugaryBeverages' as const, label: 'Sugar-sweetened beverages (Soda, Juice) 🥤' },
                                { key: 'processedSnacks' as const, label: 'Processed Snacks (Chips, Cookies) 🍟' },
                                { key: 'alcohol' as const, label: 'Alcoholic beverages 🍷' },
                            ].map((row) => (
                                <div
                                    key={row.key}
                                    style={{
                                        background: 'rgba(255, 255, 255, 0.02)',
                                        border: '1px solid rgba(255, 255, 255, 0.06)',
                                        borderRadius: 10,
                                        padding: '10px',
                                        marginBottom: 8,
                                    }}
                                >
                                    <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', marginBottom: 6 }}>
                                        {row.label}
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                                        {['0 Times', '1-2 Times', '3-4 Times', '5+ Times'].map((freq) => {
                                            const active = consumptionFrequency[row.key] === freq
                                            return (
                                                <button
                                                    key={freq}
                                                    type="button"
                                                    onClick={() =>
                                                        setConsumptionFrequency((prev) => ({
                                                            ...prev,
                                                            [row.key]: freq,
                                                        }))
                                                    }
                                                    style={{
                                                        padding: '6px 0',
                                                        borderRadius: 6,
                                                        border: active ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.06)',
                                                        background: active ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.03)',
                                                        color: active ? '#0b0f19' : 'var(--text-muted)',
                                                        fontSize: 10,
                                                        fontWeight: 700,
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    {freq}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Q16: Wake-up & Bedtime Circadian Rhythm */}
                        <div className="section-title">16. Circadian Schedule (Meal Timings)</div>
                        <div className="grid-2" style={{ marginBottom: 16 }}>
                            <StyledSelect
                                label="Usual Wake-up Time"
                                value={wakeUpTime}
                                onChange={(e) => setWakeUpTime(e.target.value)}
                            >
                                <option value="Before 6:00 AM">🌅 Before 6:00 AM (Early Riser)</option>
                                <option value="6:00 AM - 8:00 AM">⏰ 6:00 AM - 8:00 AM (Standard)</option>
                                <option value="8:00 AM - 10:00 AM">☕ 8:00 AM - 10:00 AM</option>
                                <option value="After 10:00 AM">🌙 After 10:00 AM (Late Riser)</option>
                            </StyledSelect>

                            <StyledSelect
                                label="Usual Bedtime"
                                value={bedtime}
                                onChange={(e) => setBedtime(e.target.value)}
                            >
                                <option value="Before 10:00 PM">😴 Before 10:00 PM</option>
                                <option value="10:00 PM - Midnight">🌙 10:00 PM - Midnight</option>
                                <option value="After Midnight">🦉 After Midnight</option>
                            </StyledSelect>
                        </div>

                        {/* Q19: Cultural/Religious Restrictions & Preference */}
                        <div className="grid-2" style={{ marginBottom: 20 }}>
                            <StyledSelect
                                label="Dietary Preference"
                                value={dietaryPreference}
                                onChange={(e) => setDietaryPreference(e.target.value)}
                            >
                                <option value="omnivore">🥩 Omnivore (Meat + Veg)</option>
                                <option value="vegetarian">🧀 Vegetarian (Lacto-Ovo)</option>
                                <option value="vegan">🌱 Vegan (100% Plant-Based)</option>
                            </StyledSelect>

                            <StyledInput
                                label="19. Cultural / Religious Restrictions"
                                type="text"
                                value={culturalRestrictions}
                                onChange={(e) => setCulturalRestrictions(e.target.value)}
                                placeholder="e.g. Halal, Kosher, Jain, Hindu fasting"
                            />
                        </div>

                        <div className="grid-2">
                            <Button type="button" variant="secondary" onClick={prevStep}>
                                ← Back
                            </Button>
                            <Button
                                type="submit"
                                style={{
                                    fontWeight: 900,
                                    background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-green))',
                                    color: '#0b0f19',
                                }}
                            >
                                Generate Nutrition Plan 🚀
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}
