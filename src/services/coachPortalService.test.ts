import { describe, it, expect } from 'vitest'
import {
    buildCoachClientRoster,
    saveCoachOverride,
    loadCoachOverrides,
    addCustomCoachClient,
    syncOnboardedClient,
    getEffectiveClientTargets,
} from './coachPortalService'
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

    it('automatically reflects client onboarding coach selection & coach macro overrides across both interfaces', () => {
        const intake: IntakeDiagnostics = {
            fullName: 'faisalmonaf75',
            age: 29,
            sex: 'Male',
            weightKg: 76,
            heightCm: 178,
            activityLevel: 'Moderately Active',
            dietaryPreference: 'omnivore',
            primaryGoal: 'lose_fat',
        }

        syncOnboardedClient({
            id: 'client_local',
            name: 'faisalmonaf75',
            email: 'faisalmonaf75@gmail.com',
            intake,
            trackId: 'athletic',
            assignedCoachId: 'spec_coach_custom_2',
            assignedCoachName: 'Coach Priya Nair',
        })

        const roster = buildCoachClientRoster(intake)
        const clientInRoster = roster.find((c) => c.id === 'client_local')
        expect(clientInRoster?.assignedCoachId).toBe('spec_coach_custom_2')
        expect(clientInRoster?.assignedCoachName).toBe('Coach Priya Nair')
        expect(clientInRoster?.trackId).toBe('athletic')

        // Coach overrides calories -> Client side getEffectiveClientTargets reflects it
        saveCoachOverride({
            clientId: 'client_local',
            customCalories: 2350,
            customProteinG: 175,
            coachNote: 'Great progress! Keep hydration at 3.5L.',
            approved: true,
            updatedAt: new Date().toISOString(),
        })

        const effective = getEffectiveClientTargets('client_local', {
            calories: 2100,
            proteinG: 150,
            carbsG: 200,
            fatG: 70,
            fiberG: 30,
        })
        expect(effective.coachApproved).toBe(true)
        expect(effective.calories).toBe(2350)
        expect(effective.proteinG).toBe(175)
        expect(effective.coachNote).toContain('Great progress')
    })
})
