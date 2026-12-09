import { describe, it, expect } from 'vitest'
import { generate7DayExerciseProgram, filterSuitableExercises } from './exercisePlanEngine'
import { CLINICAL_EXERCISES_DATA } from '../db/clinicalExercisesData'
import type { IntakeDiagnostics } from '../types'

describe('7-Day Clinical Exercise Program Engine (100-Exercise DB)', () => {
    it('loads all 100 exercises from Expanded_Master_Exercise_Database.xlsx with direct YouTube watch links', () => {
        expect(CLINICAL_EXERCISES_DATA.length).toBe(100)
        const allDirectWatch = CLINICAL_EXERCISES_DATA.every((ex) =>
            /^https:\/\/www\.youtube\.com\/watch\?v=[a-zA-Z0-9_-]{11}$/.test(ex.youtubeLink)
        )
        expect(allDirectWatch).toBe(true)
    })

    it('generates 7 different daily regimes without repeating exercises back-to-back', () => {
        const intake: IntakeDiagnostics = {
            fullName: 'faisalmonaf75',
            age: 29,
            sex: 'Male',
            weightKg: 76,
            heightCm: 178,
            activityLevel: 'Very Active (Hard exercise 6-7 days/week)',
            exerciseDaysPerWeek: 5,
            exerciseTypes: ['Strength Training/Weightlifting', 'Cardio (Running, Cycling, Swimming)'],
            primaryGoal: 'build_muscle',
            healthConditions: [],
            jointLimitations: ['None / Healthy'],
        }

        const program = generate7DayExerciseProgram(intake, 'athletic')
        expect(program.days.length).toBe(7)
        expect(program.weeklyTrainingDays).toBe(5)

        // Monday & Tuesday should have completely different exercises
        const monIds = new Set(program.days[0].exercises.map((e) => e.exercise.id))
        const tueIds = new Set(program.days[1].exercises.map((e) => e.exercise.id))
        const overlap = [...monIds].filter((id) => tueIds.has(id))
        expect(overlap.length).toBe(0)

        // Each training day has 5 exercises with Weeks 1-3 & Weeks 4-6 progression + YouTube link
        expect(program.days[0].exercises.length).toBe(5)
        expect(program.days[0].exercises[0].setsRepsBase.length).toBeGreaterThan(0)
        expect(program.days[0].exercises[0].setsRepsProgression.length).toBeGreaterThan(0)
        expect(program.days[0].exercises[0].exercise.youtubeLink).toContain('youtube.com')
    })

    it('filters out supine/unsafe exercises for Pre/Post-Natal & Lactating mothers', () => {
        const maternalIntake: IntakeDiagnostics = {
            age: 30,
            sex: 'Female',
            weightKg: 65,
            heightCm: 162,
            activityLevel: 'Lightly Active (Light exercise 1-3 days/week)',
            exerciseDaysPerWeek: 3,
            healthConditions: ['lactating'],
        }

        const { suitableExercises, safetyAlerts } = filterSuitableExercises(CLINICAL_EXERCISES_DATA, maternalIntake, 'maternal')
        const hasUnsafe = suitableExercises.some((e) => e.prePostNatalFriendly.toLowerCase().startsWith('no'))
        expect(hasUnsafe).toBe(false)
        expect(safetyAlerts.some((a) => a.includes('Pre/Post-Natal'))).toBe(true)
    })

    it('filters out knee & back contraindicated exercises when client reports joint limitations', () => {
        const rehabIntake: IntakeDiagnostics = {
            age: 52,
            sex: 'Male',
            weightKg: 84,
            heightCm: 174,
            activityLevel: 'Moderately Active',
            exerciseDaysPerWeek: 4,
            jointLimitations: ['Knees / Hips', 'Lower Back'],
            healthConditions: ['hypertension'],
        }

        const { suitableExercises, safetyAlerts } = filterSuitableExercises(CLINICAL_EXERCISES_DATA, rehabIntake, 'rehab')
        const hasKneeContra = suitableExercises.some((e) => e.contraindications.toLowerCase().includes('severe knee'))
        const hasBackContra = suitableExercises.some((e) => e.contraindications.toLowerCase().includes('lower back'))
        const hasBpContra = suitableExercises.some((e) => e.contraindications.toLowerCase().includes('hypertension'))

        expect(hasKneeContra).toBe(false)
        expect(hasBackContra).toBe(false)
        expect(hasBpContra).toBe(false)
        expect(safetyAlerts.length).toBeGreaterThanOrEqual(3)
    })
})
