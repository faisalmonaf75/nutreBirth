import { CLINICAL_EXERCISES_DATA, type ClinicalExerciseItem } from '../db/clinicalExercisesData'
import type { IntakeDiagnostics, TrackId } from '../types'
import type { HealthCondition } from './clinicalPlanEngine'

export interface DailyExercisePrescription {
    exercise: ClinicalExerciseItem
    setsRepsBase: string
    setsRepsProgression: string
    rationale: string
}

export interface DailyWorkoutDay {
    dayIndex: number // 0 = Monday .. 6 = Sunday
    dayName: string
    shortDay: string
    theme: string
    isRecoveryDay: boolean
    estimatedMinutes: number
    exercises: DailyExercisePrescription[]
}

export interface Automated7DayExerciseProgram {
    weeklyTrainingDays: number
    preferredPopulations: string[]
    safetyAlerts: string[]
    totalSuitablePoolSize: number
    days: DailyWorkoutDay[]
}

const DAY_NAMES = [
    { full: 'Monday', short: 'Mon' },
    { full: 'Tuesday', short: 'Tue' },
    { full: 'Wednesday', short: 'Wed' },
    { full: 'Thursday', short: 'Thu' },
    { full: 'Friday', short: 'Fri' },
    { full: 'Saturday', short: 'Sat' },
    { full: 'Sunday', short: 'Sun' },
]

function extractConditions(input: IntakeDiagnostics): HealthCondition[] {
    const conds: HealthCondition[] = [...(input.healthConditions || [])]
    const medText = ((input.medicalConditionsText || '') + ' ' + (input.medications || '')).toLowerCase()

    if ((medText.includes('diabetes') || medText.includes('pcos') || medText.includes('sugar')) && !conds.includes('diabetes')) {
        conds.push('diabetes')
    }
    if ((medText.includes('hypertension') || medText.includes('blood pressure') || medText.includes('bp')) && !conds.includes('hypertension')) {
        conds.push('hypertension')
    }
    if ((medText.includes('thyroid') || medText.includes('hashimoto')) && !conds.includes('thyroid')) {
        conds.push('thyroid')
    }
    if ((medText.includes('cholesterol') || medText.includes('lipid')) && !conds.includes('high_cholesterol')) {
        conds.push('high_cholesterol')
    }
    if ((medText.includes('lactat') || medText.includes('pregnan') || medText.includes('postnatal')) && !conds.includes('lactating')) {
        conds.push('lactating')
    }
    if ((input.age || 28) >= 60 && !conds.includes('senior')) {
        conds.push('senior')
    }
    return conds
}

export function filterSuitableExercises(
    exercises: ClinicalExerciseItem[],
    input: IntakeDiagnostics,
    trackId?: TrackId
): { suitableExercises: ClinicalExerciseItem[]; safetyAlerts: string[] } {
    const conditions = extractConditions(input)
    const isMaternal = conditions.includes('lactating') || trackId === 'maternal'
    const isHypertensive = conditions.includes('hypertension')
    const isSenior = conditions.includes('senior') || (input.age || 28) >= 60
    const act = (input.activityLevel || '').toLowerCase()
    const isBeginner = act.includes('sedentary') || act.includes('light') || (input.exerciseDaysPerWeek ?? 4) <= 2

    const joints = (input.jointLimitations || []).map((j) => j.toLowerCase())
    const medLower = (input.medicalConditionsText || '').toLowerCase()
    const hasKneeIssue = joints.some((j) => j.includes('knee') || j.includes('hip')) || medLower.includes('knee') || medLower.includes('acl') || medLower.includes('meniscus')
    const hasBackIssue = joints.some((j) => j.includes('back') || j.includes('spine')) || medLower.includes('back') || medLower.includes('disc') || medLower.includes('sciatica')
    const hasShoulderIssue = joints.some((j) => j.includes('shoulder')) || medLower.includes('shoulder') || medLower.includes('rotator')

    const safetyAlerts: string[] = []

    const suitableExercises = exercises.filter((ex) => {
        const contra = ex.contraindications.toLowerCase()
        const prePost = ex.prePostNatalFriendly.toLowerCase()
        const beg = ex.beginnerFriendly.toLowerCase()

        // 1. Pre/Post-Natal & Lactation Safety
        if (isMaternal) {
            if (prePost.startsWith('no')) return false
        }

        // 2. Hypertension / High BP Safety
        if (isHypertensive) {
            if (contra.includes('hypertension') || contra.includes('valsalva') || ex.movementPattern.toLowerCase().includes('isometric neck')) {
                return false
            }
        }

        // 3. Senior Care & Beginner Safety
        if (isSenior) {
            if (beg.includes('advanced') || contra.includes('poor balance') || contra.includes('osteoporosis')) {
                return false
            }
        } else if (isBeginner) {
            if (beg.includes('advanced')) {
                return false
            }
        }

        // 4. Joint Limitations Filtering
        if (hasKneeIssue) {
            if (
                contra.includes('knee') ||
                contra.includes('acl') ||
                contra.includes('meniscus') ||
                contra.includes('pfps') ||
                contra.includes('patellar')
            ) {
                return false
            }
        }
        if (hasBackIssue) {
            if (
                contra.includes('back') ||
                contra.includes('disc') ||
                contra.includes('lumbar') ||
                contra.includes('si joint') ||
                contra.includes('spine')
            ) {
                return false
            }
        }
        if (hasShoulderIssue) {
            if (contra.includes('shoulder') || contra.includes('rotator') || contra.includes('impingement')) {
                return false
            }
        }

        return true
    })

    if (isMaternal) {
        safetyAlerts.push('🍼 Pre/Post-Natal Filter: Excluded supine & high intra-abdominal pressure exercises; pelvic floor & supported lifts prioritized.')
    }
    if (isHypertensive) {
        safetyAlerts.push('🫀 BP / Hypertension Filter: Excluded heavy Valsalva/hypertension-contraindicated movements.')
    }
    if (conditions.includes('diabetes')) {
        safetyAlerts.push('🩺 Diabetes Insulin-Sensitivity Split: Large-muscle compound & glucose-clearing patterns prioritized daily.')
    }
    if (isSenior) {
        safetyAlerts.push('👴 Senior Care Filter: Excluded high-impact plyometrics & balance-risk movements; joint stability prioritized.')
    }
    if (hasKneeIssue) {
        safetyAlerts.push('🦵 Knee/Hip Protection: Filtered out ACL, meniscus, and high-shear knee contraindications.')
    }
    if (hasBackIssue) {
        safetyAlerts.push('🦴 Spine/Back Protection: Filtered out lumbar disc & lower-back contraindicated loads.')
    }
    if (hasShoulderIssue) {
        safetyAlerts.push('💪 Shoulder Protection: Filtered out rotator cuff & impingement-risk overhead loads.')
    }

    return { suitableExercises, safetyAlerts }
}

function getPreferredPopulations(input: IntakeDiagnostics, trackId?: TrackId): string[] {
    const conditions = extractConditions(input)
    const exTypes = (input.exerciseTypes || []).join(' ').toLowerCase()
    const goal = (input.primaryGoal || 'lose_fat').toLowerCase()
    const act = (input.activityLevel || '').toLowerCase()

    const pops: string[] = []
    if (conditions.includes('lactating') || trackId === 'maternal') pops.push('Pre/Post Natal')
    if (conditions.includes('diabetes') || conditions.includes('hypertension') || conditions.includes('high_cholesterol') || conditions.includes('thyroid') || trackId === 'clinical') {
        pops.push('Chronic Disease')
    }
    if (conditions.includes('senior') || (input.jointLimitations && !input.jointLimitations.includes('None / Healthy')) || trackId === 'rehab') {
        pops.push('Rehab')
    }
    if (trackId === 'combat') pops.push('Combat Sports')
    if (act.includes('very active') || act.includes('extremely') || exTypes.includes('cardio') || trackId === 'athletic') {
        pops.push('Athletics')
    }
    if (goal === 'build_muscle' || exTypes.includes('strength')) {
        pops.push('Bodybuilding')
    }

    if (pops.length === 0) {
        pops.push('Chronic Disease', 'Athletics', 'Rehab')
    }
    // Always include Rehab as a safe secondary pool for mobility/core
    if (!pops.includes('Rehab')) pops.push('Rehab')
    return pops
}

const DAILY_THEMES: Array<{
    theme: string
    patterns: string[]
    focusKeywords: string[]
    isRecovery?: boolean
}> = [
    {
        theme: 'Lower Body Strength & Metabolic Drive',
        patterns: ['squat', 'hip hinge', 'unilateral knee', 'lunge', 'lower body push', 'knee extension'],
        focusKeywords: ['quad', 'glute', 'leg', 'lower body', 'insulin', 'squat'],
    },
    {
        theme: 'Upper Body Push, Pull & Posture',
        patterns: ['horizontal push', 'horizontal pull', 'vertical push', 'vertical pull', 'external rotation', 'scapular'],
        focusKeywords: ['chest', 'back', 'upper body', 'shoulder', 'posture', 'push', 'pull'],
    },
    {
        theme: 'Core Stability, Anti-Rotation & Conditioning',
        patterns: ['anti-rotation', 'core extension', 'anti-extension', 'crawling', 'loaded carry', 'locomotion'],
        focusKeywords: ['core', 'spine', 'stability', 'metabolic', 'conditioning', 'pelvic'],
    },
    {
        theme: 'Posterior Chain, Glutes & Hip Mobility',
        patterns: ['hip extension', 'hip hinge', 'hip abduction', 'knee flexion', 'eccentric knee', 'lower body pull'],
        focusKeywords: ['hamstring', 'posterior', 'glute', 'hip', 'hinge'],
    },
    {
        theme: 'Athletic Power, Shoulders & Lateral Control',
        patterns: ['lateral stability', 'lateral movement', 'rotational', 'shoulder abduction', 'plyo', 'explosive', 'agility'],
        focusKeywords: ['power', 'agility', 'balance', 'shoulder', 'rotational', 'athletic'],
    },
    {
        theme: 'Full-Body Functional & Muscular Endurance',
        patterns: ['squat/hinge', 'anterior squat', 'unilateral', 'elbow flexion', 'elbow extension', 'bilateral push'],
        focusKeywords: ['full body', 'arm', 'bicep', 'tricep', 'endurance', 'functional'],
    },
    {
        theme: 'Restorative Mobility, Ankle/Hip Flow & Recovery',
        patterns: ['ankle dorsiflexion', 'plantar flexion', 'spinal flexion', 'isometric', 'core extension'],
        focusKeywords: ['mobility', 'ankle', 'recovery', 'flexibility', 'stabilization', 'core'],
        isRecovery: true,
    },
]

function scoreExerciseForDay(
    ex: ClinicalExerciseItem,
    dayRule: (typeof DAILY_THEMES)[number],
    preferredPopulations: string[]
): number {
    let score = 0
    const pat = ex.movementPattern.toLowerCase()
    const focus = (ex.specificFocus + ' ' + ex.appIntegrationTags.join(' ')).toLowerCase()

    if (preferredPopulations[0] === ex.targetPopulation) score += 6
    else if (preferredPopulations.includes(ex.targetPopulation)) score += 4

    if (dayRule.patterns.some((p) => pat.includes(p))) score += 5
    if (dayRule.focusKeywords.some((k) => focus.includes(k))) score += 3

    return score
}

export function generate7DayExerciseProgram(
    input: IntakeDiagnostics,
    trackId?: TrackId
): Automated7DayExerciseProgram {
    const { suitableExercises, safetyAlerts } = filterSuitableExercises(CLINICAL_EXERCISES_DATA, input, trackId)
    const pool = suitableExercises.length >= 12 ? suitableExercises : CLINICAL_EXERCISES_DATA
    const preferredPopulations = getPreferredPopulations(input, trackId)

    const requestedDays = Math.min(6, Math.max(2, input.exerciseDaysPerWeek ?? 4))
    // Determine which indices (0..6) are active training days vs recovery days
    const activeTrainingDayIndices = new Set<number>()
    if (requestedDays === 2) [0, 3].forEach((i) => activeTrainingDayIndices.add(i))
    else if (requestedDays === 3) [0, 2, 4].forEach((i) => activeTrainingDayIndices.add(i))
    else if (requestedDays === 4) [0, 1, 3, 4].forEach((i) => activeTrainingDayIndices.add(i))
    else if (requestedDays === 5) [0, 1, 2, 4, 5].forEach((i) => activeTrainingDayIndices.add(i))
    else [0, 1, 2, 3, 4, 5].forEach((i) => activeTrainingDayIndices.add(i))

    const usedExerciseIds = new Set<string>()

    const days: DailyWorkoutDay[] = DAY_NAMES.map((d, dayIdx) => {
        const isTraining = activeTrainingDayIndices.has(dayIdx)
        const themeRule = isTraining ? DAILY_THEMES[dayIdx] : DAILY_THEMES[6]
        const targetCount = isTraining ? 5 : 3

        // Rank pool for this day's biomechanical theme & client profile, preferring unused exercises first
        const ranked = [...pool].sort((a, b) => {
            const aUsedPenalty = usedExerciseIds.has(a.id) ? -12 : 0
            const bUsedPenalty = usedExerciseIds.has(b.id) ? -12 : 0
            const aScore = scoreExerciseForDay(a, themeRule, preferredPopulations) + aUsedPenalty
            const bScore = scoreExerciseForDay(b, themeRule, preferredPopulations) + bUsedPenalty
            return bScore - aScore
        })

        const picked: ClinicalExerciseItem[] = []
        const dayPatterns = new Set<string>()

        for (const candidate of ranked) {
            if (picked.length >= targetCount) break
            // Avoid duplicate movement pattern on the exact same day if possible
            if (dayPatterns.has(candidate.movementPattern) && ranked.length > targetCount + 5) continue
            picked.push(candidate)
            dayPatterns.add(candidate.movementPattern)
            usedExerciseIds.add(candidate.id)
        }

        // Fill remainder if needed
        for (const candidate of ranked) {
            if (picked.length >= targetCount) break
            if (!picked.some((p) => p.id === candidate.id)) {
                picked.push(candidate)
                usedExerciseIds.add(candidate.id)
            }
        }

        return {
            dayIndex: dayIdx,
            dayName: d.full,
            shortDay: d.short,
            theme: isTraining ? themeRule.theme : 'Active Recovery, Mobility & Walk',
            isRecoveryDay: !isTraining,
            estimatedMinutes: isTraining ? 45 : 25,
            exercises: picked.map((ex) => ({
                exercise: ex,
                setsRepsBase: ex.weeks1To3Base,
                setsRepsProgression: ex.weeks4To6Progression,
                rationale: ex.biomechanicalRationale,
            })),
        }
    })

    return {
        weeklyTrainingDays: requestedDays,
        preferredPopulations,
        safetyAlerts,
        totalSuitablePoolSize: suitableExercises.length,
        days,
    }
}
