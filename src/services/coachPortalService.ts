import { generateAutomatedNutritionPlan, type AutomatedNutritionPlanResult, type HealthCondition } from './clinicalPlanEngine'
import type { IntakeDiagnostics } from '../types'

export interface CoachClientOverride {
    clientId: string
    customCalories?: number
    customProteinG?: number
    customCarbsG?: number
    customFatG?: number
    coachNote?: string
    approved: boolean
    updatedAt: string
}

export interface CoachClientProfile {
    id: string
    name: string
    email: string
    intake: IntakeDiagnostics
    plan: AutomatedNutritionPlanResult
    adherencePct: number
    isLiveLocalClient?: boolean
}

export interface NewCoachClientInput {
    name: string
    email: string
    age: number
    sex: 'Male' | 'Female'
    weightKg: number
    heightCm: number
    activityLevel: string
    dietaryPreference: 'omnivore' | 'vegetarian' | 'vegan'
    primaryGoal: 'lose_fat' | 'build_muscle' | 'maintain' | 'recomp'
    healthConditions: HealthCondition[]
    allergies: string[]
}

const OVERRIDES_KEY = 'nutrebirth_coach_overrides_v1'
const CUSTOM_CLIENTS_KEY = 'nutrebirth_coach_custom_clients_v1'
let memoryOverrides: Record<string, CoachClientOverride> = {}
let memoryCustomClients: Array<{ id: string; name: string; email: string; adherencePct: number; intake: IntakeDiagnostics }> = []

export function loadCoachOverrides(): Record<string, CoachClientOverride> {
    try {
        if (typeof localStorage === 'undefined') return memoryOverrides
        const raw = localStorage.getItem(OVERRIDES_KEY)
        return raw ? JSON.parse(raw) : {}
    } catch {
        return memoryOverrides
    }
}

export function saveCoachOverride(override: CoachClientOverride): Record<string, CoachClientOverride> {
    const current = loadCoachOverrides()
    const updated = { ...current, [override.clientId]: override }
    memoryOverrides = updated
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(OVERRIDES_KEY, JSON.stringify(updated))
        }
    } catch {
        // ignore storage errors
    }
    return updated
}

export function loadCustomCoachClients(): Array<{ id: string; name: string; email: string; adherencePct: number; intake: IntakeDiagnostics }> {
    try {
        if (typeof localStorage === 'undefined') return memoryCustomClients
        const raw = localStorage.getItem(CUSTOM_CLIENTS_KEY)
        return raw ? JSON.parse(raw) : []
    } catch {
        return memoryCustomClients
    }
}

export function addCustomCoachClient(input: NewCoachClientInput): CoachClientProfile[] {
    const existing = loadCustomCoachClients()
    const newEntry = {
        id: `client_${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim() || `${input.name.trim().toLowerCase().replace(/\s+/g, '.')}@client.nutrebirth.com`,
        adherencePct: 100,
        intake: {
            fullName: input.name.trim(),
            age: input.age,
            sex: input.sex,
            weightKg: input.weightKg,
            heightCm: input.heightCm,
            activityLevel: input.activityLevel,
            exerciseDaysPerWeek: input.activityLevel.toLowerCase().includes('very') ? 6 : 4,
            dietaryPreference: input.dietaryPreference,
            primaryGoal: input.primaryGoal,
            healthConditions: input.healthConditions,
            allergies: input.allergies.length > 0 ? input.allergies : ['None'],
        } as IntakeDiagnostics,
    }
    const updated = [newEntry, ...existing]
    memoryCustomClients = updated
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(CUSTOM_CLIENTS_KEY, JSON.stringify(updated))
        }
    } catch {
        // ignore
    }
    return buildCoachClientRoster(newEntry.intake)
}

export function buildCoachClientRoster(localIntake: IntakeDiagnostics): CoachClientProfile[] {
    const customClients = loadCustomCoachClients()
    const defaultClients: Array<{ id: string; name: string; email: string; adherencePct: number; intake: IntakeDiagnostics }> = [
        {
            id: 'client_local',
            name: localIntake.fullName || 'faisalmonaf75',
            email: 'faisalmonaf75@gmail.com',
            adherencePct: 92,
            intake: localIntake,
        },
        ...customClients,
        {
            id: 'client_ananya',
            name: 'Ananya Sharma',
            email: 'ananya.s@example.com',
            adherencePct: 86,
            intake: {
                fullName: 'Ananya Sharma',
                age: 28,
                sex: 'Female',
                weightKg: 68,
                heightCm: 162,
                activityLevel: 'Lightly Active (Light exercise 1-3 days/week)',
                exerciseDaysPerWeek: 3,
                dietaryPreference: 'vegetarian',
                primaryGoal: 'lose_fat',
                primaryNutritionGoal: 'Manage a specific health condition (e.g., Diabetes, PCOS)',
                healthConditions: ['diabetes'],
                medicalConditionsText: 'PCOS & Insulin Resistance',
                allergies: ['None'],
                waterIntake: '2.5 Liters',
            },
        },
        {
            id: 'client_rohan',
            name: 'Rohan Verma',
            email: 'rohan.athlete@example.com',
            adherencePct: 95,
            intake: {
                fullName: 'Rohan Verma',
                age: 31,
                sex: 'Male',
                weightKg: 82,
                heightCm: 181,
                activityLevel: 'Very Active (Hard exercise 6-7 days/week)',
                exerciseDaysPerWeek: 6,
                exerciseTypes: ['Strength Training/Weightlifting', 'Cardio (Running, Cycling, Swimming)'],
                dietaryPreference: 'omnivore',
                primaryGoal: 'build_muscle',
                primaryNutritionGoal: 'Muscle Gain/Body Toning',
                healthConditions: [],
                allergies: ['None'],
                waterIntake: '4.0 Liters',
            },
        },
        {
            id: 'client_meera',
            name: 'Meera Iyer',
            email: 'meera.iyer@example.com',
            adherencePct: 89,
            intake: {
                fullName: 'Meera Iyer',
                age: 34,
                sex: 'Female',
                weightKg: 64,
                heightCm: 160,
                activityLevel: 'Moderately Active (Moderate exercise 3-5 days/week)',
                exerciseDaysPerWeek: 3,
                dietaryPreference: 'vegetarian',
                primaryGoal: 'maintain',
                primaryNutritionGoal: 'General Health and Wellness',
                healthConditions: ['lactating'],
                allergies: ['Nuts'],
                waterIntake: '3.5 Liters',
            },
        },
    ]

    return defaultClients.map((c) => {
        const plan = generateAutomatedNutritionPlan({
            fullName: c.name,
            age: c.intake.age || 28,
            sex: (c.intake.sex as 'Male' | 'Female') || 'Male',
            weightKg: c.intake.weightKg || 75,
            heightCm: c.intake.heightCm || 175,
            activityLevel: c.intake.activityLevel || 'Moderately Active',
            dietaryPreference: (c.intake.dietaryPreference as any) || 'omnivore',
            primaryGoal: c.intake.primaryGoal || 'lose_fat',
            primaryNutritionGoal: c.intake.primaryNutritionGoal,
            healthConditions: c.intake.healthConditions || [],
            medicalConditionsText: c.intake.medicalConditionsText,
            allergies: c.intake.allergies || [],
            exerciseDaysPerWeek: c.intake.exerciseDaysPerWeek,
            exerciseTypes: c.intake.exerciseTypes,
            waterIntake: c.intake.waterIntake,
            wakeUpTime: c.intake.wakeUpTime,
            bedTime: c.intake.bedtime,
        })

        return {
            id: c.id,
            name: c.name,
            email: c.email,
            intake: c.intake,
            plan,
            adherencePct: c.adherencePct,
            isLiveLocalClient: c.id === 'client_local',
        }
    })
}

export function postCoachReplyToChat(replyText: string): boolean {
    if (!replyText.trim()) return false
    const key = `nutrebirth_chat_log_${new Date().toISOString().slice(0, 10)}`
    try {
        if (typeof localStorage === 'undefined') return true
        const raw = localStorage.getItem(key)
        const existing = raw ? JSON.parse(raw) : []
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        const updated = [
            ...existing,
            {
                id: `coach_${Date.now()}`,
                sender: 'coach',
                text: replyText.trim(),
                timestamp: nowStr,
            },
        ]
        localStorage.setItem(key, JSON.stringify(updated))
        return true
    } catch {
        return false
    }
}
