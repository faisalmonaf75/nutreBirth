import { describe, it, expect } from 'vitest'
import { buildCoachClientRoster, saveCoachOverride, loadCoachOverrides, addCustomCoachClient } from './coachPortalService'
import type { IntakeDiagnostics } from '../types'

describe('Coach Portal Service', () => {
    it('builds the client roster including the live local client and clinical/athletic profiles', () => {
        const localIntake: IntakeDiagnostics = {
            fullName: 'faisalmonaf75',
            age: 29,
            sex: 'Male',
            weightKg: 76,
            heightCm: 178,
            activityLevel: 'Very Active (Hard exercise 6-7 days/week)',
            exerciseDaysPerWeek: 6,
            dietaryPreference: 'omnivore',
            primaryGoal: 'build_muscle',
            healthConditions: [],
        }

        const roster = buildCoachClientRoster(localIntake)
        expect(roster.length).toBe(4)

        const live = roster.find((c) => c.isLiveLocalClient)
        expect(live?.name).toBe('faisalmonaf75')
        expect(live?.plan.clientSummary.isAthlete).toBe(true)

        const diabetic = roster.find((c) => c.id === 'client_ananya')
        expect(diabetic?.plan.clientSummary.activeConditions).toContain('diabetes')
    })

    it('persists coach macro overrides and approval status', () => {
        saveCoachOverride({
            clientId: 'client_local',
            customCalories: 2650,
            customProteinG: 185,
            coachNote: 'Approved for 4-week lean bulk phase.',
            approved: true,
            updatedAt: '2026-11-27T10:15:00Z',
        })

        const overrides = loadCoachOverrides()
        expect(overrides['client_local']?.approved).toBe(true)
        expect(overrides['client_local']?.customCalories).toBe(2650)
    })

    it('adds a custom client to the coach roster and computes their Mifflin-St Jeor plan', () => {
        const roster = addCustomCoachClient({
            name: 'Vikram Singh',
            email: 'vikram@example.com',
            age: 35,
            sex: 'Male',
            weightKg: 85,
            heightCm: 178,
            activityLevel: 'Moderately Active (Moderate exercise 3-5 days/week)',
            dietaryPreference: 'omnivore',
            primaryGoal: 'lose_fat',
            healthConditions: ['hypertension'],
            allergies: ['Dairy/Lactose'],
        })

        const added = roster.find((c) => c.name === 'Vikram Singh')
        expect(added).toBeDefined()
        expect(added?.plan.clientSummary.activeConditions).toContain('hypertension')
        expect(added?.plan.clientSummary.allergiesApplied).toContain('Dairy/Lactose')
    })
})
