import { generateAutomatedNutritionPlan, type AutomatedNutritionPlanResult, type HealthCondition } from './clinicalPlanEngine'
import type { CheckInRecord, IntakeDiagnostics, TrackId } from '../types'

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

export interface OnboardedClientRecord {
    id: string
    name: string
    email: string
    phone?: string
    intake: IntakeDiagnostics
    trackId?: TrackId
    assignedCoachId?: string
    assignedCoachName?: string
    medicalConsultTime?: string
    latestCheckIn?: CheckInRecord
    adherencePct: number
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
    trackId?: TrackId
    assignedCoachId?: string
    assignedCoachName?: string
    medicalConsultTime?: string
    latestCheckIn?: CheckInRecord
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
    assignedCoachId?: string
    assignedCoachName?: string
}

const OVERRIDES_KEY = 'nutrebirth_coach_overrides_v1'
const CUSTOM_CLIENTS_KEY = 'nutrebirth_coach_custom_clients_v1'
const ONBOARDED_CLIENTS_KEY = 'nutrebirth_onboarded_clients_v1'

let memoryOverrides: Record<string, CoachClientOverride> = {}
let memoryCustomClients: OnboardedClientRecord[] = []
let memoryOnboardedClients: OnboardedClientRecord[] = []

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

export function getEffectiveClientTargets(
    clientId: string,
    defaultTargets: { calories: number; proteinG: number; carbsG: number; fatG: number; fiberG: number }
): {
    calories: number
    proteinG: number
    carbsG: number
    fatG: number
    fiberG: number
    coachApproved: boolean
    coachNote?: string
} {
    const ov = loadCoachOverrides()[clientId]
    if (!ov || !ov.approved) {
        return { ...defaultTargets, coachApproved: false }
    }
    return {
        calories: ov.customCalories ?? defaultTargets.calories,
        proteinG: ov.customProteinG ?? defaultTargets.proteinG,
        carbsG: ov.customCarbsG ?? defaultTargets.carbsG,
        fatG: ov.customFatG ?? defaultTargets.fatG,
        fiberG: defaultTargets.fiberG,
        coachApproved: true,
        coachNote: ov.coachNote,
    }
}

// ---------------------------------------------------------
// Live Client -> Coach Onboarding & Session Sync
// ---------------------------------------------------------
export function loadOnboardedClients(): OnboardedClientRecord[] {
    try {
        if (typeof localStorage === 'undefined') return memoryOnboardedClients
        const raw = localStorage.getItem(ONBOARDED_CLIENTS_KEY)
        return raw ? JSON.parse(raw) : []
    } catch {
        return memoryOnboardedClients
    }
}

export function syncOnboardedClient(payload: {
    id?: string
    name: string
    email?: string
    phone?: string
    intake: IntakeDiagnostics
    trackId?: TrackId
    assignedCoachId?: string
    assignedCoachName?: string
    medicalConsultTime?: string
    latestCheckIn?: CheckInRecord
}): OnboardedClientRecord[] {
    const clientId = payload.id || 'client_local'
    const existing = loadOnboardedClients()
    const prev = existing.find((c) => c.id === clientId)

    const record: OnboardedClientRecord = {
        id: clientId,
        name: payload.name || prev?.name || 'faisalmonaf75',
        email: payload.email || prev?.email || 'faisalmonaf75@gmail.com',
        phone: payload.phone ?? prev?.phone,
        intake: {
            ...(prev?.intake || {}),
            ...payload.intake,
            assignedCoachId: payload.assignedCoachId ?? payload.intake.assignedCoachId ?? prev?.assignedCoachId,
            assignedCoachName: payload.assignedCoachName ?? payload.intake.assignedCoachName ?? prev?.assignedCoachName,
        },
        trackId: payload.trackId ?? prev?.trackId,
        assignedCoachId: payload.assignedCoachId ?? payload.intake.assignedCoachId ?? prev?.assignedCoachId ?? 'spec_coach_1',
        assignedCoachName: payload.assignedCoachName ?? payload.intake.assignedCoachName ?? prev?.assignedCoachName ?? 'Coach Arjun Mehta',
        medicalConsultTime: payload.medicalConsultTime ?? prev?.medicalConsultTime,
        latestCheckIn: payload.latestCheckIn ?? prev?.latestCheckIn,
        adherencePct: prev?.adherencePct ?? 94,
        updatedAt: new Date().toISOString(),
    }

    const updated = [record, ...existing.filter((c) => c.id !== clientId)]
    memoryOnboardedClients = updated
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(ONBOARDED_CLIENTS_KEY, JSON.stringify(updated))
        }
    } catch {
        // ignore storage errors
    }
    return updated
}

export function loadCustomCoachClients(): OnboardedClientRecord[] {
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
    const newEntry: OnboardedClientRecord = {
        id: `client_${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim() || `${input.name.trim().toLowerCase().replace(/\s+/g, '.')}@client.nutrebirth.com`,
        adherencePct: 100,
        assignedCoachId: input.assignedCoachId || 'spec_coach_1',
        assignedCoachName: input.assignedCoachName || 'Coach Arjun Mehta',
        updatedAt: new Date().toISOString(),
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
            assignedCoachId: input.assignedCoachId || 'spec_coach_1',
            assignedCoachName: input.assignedCoachName || 'Coach Arjun Mehta',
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
    const syncedOnboarded = loadOnboardedClients()
    const customClients = loadCustomCoachClients()
    const syncedLocal = syncedOnboarded.find((c) => c.id === 'client_local')

    const liveClientRecord: OnboardedClientRecord = syncedLocal
        ? {
              ...syncedLocal,
              name: localIntake.fullName || syncedLocal.name,
              intake: { ...syncedLocal.intake, ...localIntake },
              assignedCoachId: localIntake.assignedCoachId || syncedLocal.assignedCoachId || 'spec_coach_1',
              assignedCoachName: localIntake.assignedCoachName || syncedLocal.assignedCoachName || 'Coach Arjun Mehta',
          }
        : {
              id: 'client_local',
              name: localIntake.fullName || 'faisalmonaf75',
              email: 'faisalmonaf75@gmail.com',
              adherencePct: 92,
              intake: localIntake,
              assignedCoachId: localIntake.assignedCoachId || 'spec_coach_1',
              assignedCoachName: localIntake.assignedCoachName || 'Coach Arjun Mehta',
              updatedAt: new Date().toISOString(),
          }

    const otherSynced = syncedOnboarded.filter((c) => c.id !== 'client_local')

    const sampleClients: OnboardedClientRecord[] = [
        {
            id: 'client_ananya',
            name: 'Ananya Sharma',
            email: 'ananya.s@example.com',
            adherencePct: 86,
            trackId: 'clinical',
            assignedCoachId: 'spec_coach_1',
            assignedCoachName: 'Coach Arjun Mehta',
            updatedAt: new Date().toISOString(),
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
            trackId: 'athletic',
            assignedCoachId: 'spec_coach_1',
            assignedCoachName: 'Coach Arjun Mehta',
            updatedAt: new Date().toISOString(),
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
            trackId: 'maternal',
            assignedCoachId: 'spec_coach_1',
            assignedCoachName: 'Coach Arjun Mehta',
            updatedAt: new Date().toISOString(),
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

    const combined = [liveClientRecord, ...otherSynced, ...customClients, ...sampleClients]

    return combined.map((c) => {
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
            trackId: c.trackId,
            assignedCoachId: c.assignedCoachId,
            assignedCoachName: c.assignedCoachName,
            medicalConsultTime: c.medicalConsultTime,
            latestCheckIn: c.latestCheckIn,
        }
    })
}

export function postCoachReplyToChat(replyText: string, coachName = 'Coach Arjun Mehta'): boolean {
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
                coachName,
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
