import { useEffect, useState } from 'react'
import MobileFrame from './components/common/MobileFrame'
import BottomNav, { TabId } from './components/common/BottomNav'

// Onboarding Pages
import LoginView, { type LoginUserData } from './pages/onboarding/LoginView'
import IntakeQuestionnaire from './pages/onboarding/IntakeQuestionnaire'
import ProgramSelect from './pages/onboarding/ProgramSelect'
import MedicalClearance from './pages/onboarding/MedicalClearance'
import CoachAppointment from './pages/onboarding/CoachAppointment'

// In-App Tab Views
import HubView from './pages/mobile/HubView'
import BiometricsView from './pages/mobile/BiometricsView'
import LogisticsView from './pages/mobile/LogisticsView'
import CoachChatView from './pages/mobile/CoachChatView'
import BookingPortalView from './pages/mobile/BookingPortalView'
import CoachPortalView from './pages/coach/CoachPortalView'
import LandingWebsiteView from './pages/website/LandingWebsiteView'

// Sub-Pages & Modals
import PlansSubscriptionView from './pages/mobile/PlansSubscriptionView'
import HelpSupportView from './pages/mobile/HelpSupportView'
import WeeklyCheckInModal from './components/checkin/WeeklyCheckInModal'
import AutomatedPlanView from './components/clinical/AutomatedPlanView'
import { generateAutomatedNutritionPlan } from './services/clinicalPlanEngine'
import { syncOnboardedClient } from './services/coachPortalService'
import { createAppointment, type BookingServiceOption } from './services/bookingService'
import { isOwnerUser } from './services/ownerAuthService'

// DB, Engine & Types
import { db, seedIfEmpty } from './db'
import { getProtocolData, recommendProtocolFromIntake } from './services/protocolEngine'
import type { CheckInEvaluationResult } from './services/checkInEngine'
import type { TrackId, IntakeDiagnostics, CheckInRecord } from './types'

type ScreenState =
    | 'website'
    | 'login'
    | 'questionnaire'
    | 'programs'
    | 'medical'
    | 'coach'
    | 'main'
    | 'plans'
    | 'support'
    | 'clinicalPlan'
    | 'coachPortal'

function getInitialScreen(): ScreenState {
    if (typeof window !== 'undefined') {
        const path = window.location.pathname.toLowerCase()
        const params = new URLSearchParams(window.location.search)
        if (
            path === '/app' ||
            path.startsWith('/app/') ||
            params.get('mode') === 'app' ||
            params.get('app') === '1' ||
            params.get('app') === 'true'
        ) {
            return 'login'
        }
    }
    return 'website'
}

export default function App() {
    const [screen, setScreen] = useState<ScreenState>(() => getInitialScreen())
    const [activeTab, setActiveTab] = useState<TabId>('hub')
    const [activeTrack, setActiveTrack] = useState<TrackId>('athletic')
    const [showCheckInModal, setShowCheckInModal] = useState(false)
    const [refeedActive, setRefeedActive] = useState(false)
    const [refeedTargets, setRefeedTargets] = useState<{
        calories: number
        protein: number
        carbs: number
        fat: number
        extraCarbsG: number
    } | undefined>(undefined)
    const [latestCheckIn, setLatestCheckIn] = useState<CheckInRecord | undefined>(undefined)
    const [clientEmail, setClientEmail] = useState<string>('faisalmonaf75@gmail.com')
    const [clientPhone, setClientPhone] = useState<string>('+91 98765 43210')

    const [intakeData, setIntakeData] = useState<IntakeDiagnostics>({
        fullName: 'faisalmonaf75',
        dob: '1995-06-15',
        age: 29,
        sex: 'Male',
        weightKg: 76,
        heightCm: 178,
        primaryNutritionGoal: 'Weight Loss (Fat Reduction)',
        commitmentScale: 9,
        activityLevel: 'Moderately Active (Moderate exercise 3-5 days/week)',
        exerciseDaysPerWeek: 4,
        exerciseTypes: ['Strength Training/Weightlifting', 'Cardio (Running, Cycling, Swimming)'],
        dietaryPreference: 'omnivore',
        dietaryHabitsRating: 4,
        consumptionFrequency: {
            fastFood: '1-2 Times',
            sugaryBeverages: '0 Times',
            processedSnacks: '1-2 Times',
            alcohol: '0 Times',
        },
        wakeUpTime: '6:00 AM - 8:00 AM',
        bedtime: '10:00 PM - Midnight',
        foodTrackingMethod: 'Logging on an app (e.g., MyFitnessPal)',
        waterIntake: '3.0 Liters / ~12 glasses',
        culturalRestrictions: 'None',
        allergies: ['None'],
        avgSleep: '7-9 Hours (Optimal)',
        stressMood: 'Low / Manageable',
        jointLimitations: ['None / Healthy'],
        wearables: ['Apple Watch', 'Fitbit'],
    })

    // Load persisted profile or initialize
    useEffect(() => {
        ;(async () => {
            try {
                await seedIfEmpty()
                const profile = await db.profile.get('local')
                if (profile) {
                    if (profile.trackId) {
                        setActiveTrack(profile.trackId)
                    }
                    if (profile.intake) {
                        setIntakeData(profile.intake)
                    }
                    if (profile.checkIns && profile.checkIns.length > 0) {
                        const last = profile.checkIns[profile.checkIns.length - 1]
                        setLatestCheckIn(last)
                    }
                    if (profile.refeedActive) {
                        setRefeedActive(true)
                    }
                }
            } catch (err) {
                console.warn('DB initialization notice:', err)
            }
        })()
    }, [])

    const handleLogin = (user: LoginUserData | string) => {
        const phone = typeof user === 'string' ? user : user.phone
        const name = typeof user === 'string' ? '' : user.name
        const email = typeof user === 'string' ? '' : user.email
        const role = typeof user === 'string' ? 'client' : (user.role || 'client')
        
        if (role === 'coach') {
            setScreen('coachPortal')
            return
        }

        if (email) setClientEmail(email)
        if (phone) setClientPhone(phone)

        db.profile
            .update('local', { phone, name, email })
            .catch(() => db.profile.put({ id: 'local', heightCm: 178, weightKg: 76, activityLevel: 'moderate', phone, name, email }))
        
        const nextIntake = name ? { ...intakeData, fullName: name } : intakeData
        if (name) {
            setIntakeData(nextIntake)
        }

        syncOnboardedClient({
            id: 'client_local',
            name: name || nextIntake.fullName || 'faisalmonaf75',
            email: email || clientEmail,
            phone,
            intake: nextIntake,
            trackId: activeTrack,
        })

        setScreen('questionnaire')
    }

    const handleQuestionnaireSubmit = (data: IntakeDiagnostics) => {
        const merged = {
            ...data,
            assignedCoachId: data.assignedCoachId ?? intakeData.assignedCoachId,
            assignedCoachName: data.assignedCoachName ?? intakeData.assignedCoachName,
        }
        setIntakeData(merged)
        db.profile.update('local', {
            intake: merged,
            name: merged.fullName || 'faisalmonaf75',
            heightCm: merged.heightCm || 178,
            weightKg: merged.weightKg || 76,
            age: merged.age || 29,
            sex: (merged.sex?.toLowerCase() as 'male' | 'female') || 'male',
        }).catch(() => {})

        const nextTrack: TrackId = recommendProtocolFromIntake(merged).trackId
        setActiveTrack(nextTrack)

        syncOnboardedClient({
            id: 'client_local',
            name: merged.fullName || 'faisalmonaf75',
            email: clientEmail,
            phone: clientPhone,
            intake: merged,
            trackId: nextTrack,
        })

        setScreen('programs')
    }

    const handleSelectProgram = (trackId: TrackId) => {
        setActiveTrack(trackId)
        db.profile.update('local', { trackId }).catch(() => {})
        syncOnboardedClient({
            id: 'client_local',
            name: intakeData.fullName || 'faisalmonaf75',
            email: clientEmail,
            phone: clientPhone,
            intake: intakeData,
            trackId,
        })

        if (trackId === 'clinical' || trackId === 'maternal') {
            setScreen('medical')
        } else {
            setScreen('coach')
        }
    }

    const handleMedicalClearanceConfirm = (slot: string) => {
        db.profile.update('local', { medicalConsultTime: slot }).catch(() => {})
        syncOnboardedClient({
            id: 'client_local',
            name: intakeData.fullName || 'faisalmonaf75',
            email: clientEmail,
            phone: clientPhone,
            intake: intakeData,
            trackId: activeTrack,
            medicalConsultTime: slot,
        })
        setScreen('coach')
    }

    const handleCoachComplete = (
        selectedCoach: BookingServiceOption,
        kickoffDateIso: string,
        kickoffDateLabel: string,
        kickoffSlot: string
    ) => {
        const updatedIntake: IntakeDiagnostics = {
            ...intakeData,
            assignedCoachId: selectedCoach.id,
            assignedCoachName: selectedCoach.specialist,
        }
        setIntakeData(updatedIntake)

        db.profile
            .update('local', {
                coachBooked: true,
                assignedCoachId: selectedCoach.id,
                assignedCoachName: selectedCoach.specialist,
                intake: updatedIntake,
            })
            .catch(() => {})

        syncOnboardedClient({
            id: 'client_local',
            name: updatedIntake.fullName || 'faisalmonaf75',
            email: clientEmail,
            phone: clientPhone,
            intake: updatedIntake,
            trackId: activeTrack,
            assignedCoachId: selectedCoach.id,
            assignedCoachName: selectedCoach.specialist,
        })

        createAppointment({
            serviceId: selectedCoach.id,
            serviceType: 'coach',
            dateIso: kickoffDateIso,
            dateLabel: kickoffDateLabel,
            timeSlot: kickoffSlot,
            mode: selectedCoach.modes[0] || 'HD Video Call',
            notes: `Onboarding Kickoff Call (${activeTrack.toUpperCase()} Track)`,
            clientName: updatedIntake.fullName || 'faisalmonaf75',
            clientEmail,
        })

        setScreen('main')
        setActiveTab('hub')
    }

    const handleCheckInComplete = (record: CheckInRecord, result: CheckInEvaluationResult) => {
        setLatestCheckIn(record)
        if (result.refeedRecommended && result.refeedTargets) {
            setRefeedActive(true)
            setRefeedTargets(result.refeedTargets)
        } else if (result.verdict === 'green') {
            setRefeedActive(false)
        }

        db.profile.update('local', {
            refeedActive: result.refeedRecommended,
        }).catch(() => {})

        syncOnboardedClient({
            id: 'client_local',
            name: intakeData.fullName || 'faisalmonaf75',
            email: clientEmail,
            phone: clientPhone,
            intake: intakeData,
            trackId: activeTrack,
            latestCheckIn: record,
        })

        setShowCheckInModal(false)
        setActiveTab('hub')
    }

    const protocol = getProtocolData(activeTrack)
    const isOwner = isOwnerUser(clientEmail, intakeData.fullName)
    const isBottomNavVisible = screen === 'main' && !showCheckInModal

    if (screen === 'website') {
        return (
            <LandingWebsiteView
                onStartOnboarding={() => setScreen('login')}
                onGoToApp={() => setScreen('main')}
            />
        )
    }

    return (
        <MobileFrame>
            {/* 1. Onboarding: Login */}
            {screen === 'login' && (
                <LoginView
                    onLogin={handleLogin}
                    onOpenWebsite={() => setScreen('website')}
                />
            )}

            {/* 2. Onboarding: Intake Diagnostics */}
            {screen === 'questionnaire' && (
                <IntakeQuestionnaire
                    initialData={intakeData}
                    onSubmit={handleQuestionnaireSubmit}
                    onBack={() => setScreen('login')}
                />
            )}

            {/* 3. Onboarding: Program Track Selection */}
            {screen === 'programs' && (
                <ProgramSelect
                    intake={intakeData}
                    onBack={() => setScreen('questionnaire')}
                    onSelectProgram={handleSelectProgram}
                />
            )}

            {/* 4. Onboarding: Conditional Medical Clearance */}
            {screen === 'medical' && (
                <MedicalClearance
                    onBack={() => setScreen('programs')}
                    onConfirm={handleMedicalClearanceConfirm}
                />
            )}

            {/* 5. Onboarding: Coach Appointment */}
            {screen === 'coach' && (
                <CoachAppointment
                    onBack={() => setScreen('programs')}
                    onComplete={handleCoachComplete}
                />
            )}

            {/* 6. Main App Views (Tabs) */}
            {screen === 'main' && (
                <>
                    {activeTab === 'hub' && (
                        <HubView
                            trackId={activeTrack}
                            intake={intakeData}
                            onRetakeTriage={() => setScreen('programs')}
                            onOpenCheckIn={() => setShowCheckInModal(true)}
                            onOpenClinicalPlan={() => setScreen('clinicalPlan')}
                            refeedActive={refeedActive}
                            refeedTargets={refeedTargets}
                            latestCheckIn={latestCheckIn}
                        />
                    )}
                    {activeTab === 'biometrics' && <BiometricsView />}
                    {activeTab === 'logistics' && <LogisticsView trackId={activeTrack} />}
                    {activeTab === 'booking' && (
                        <BookingPortalView
                            isOwner={isOwner}
                            clientName={intakeData.fullName || 'faisalmonaf75'}
                            clientEmail={clientEmail}
                            onNavigatePlans={() => setScreen('plans')}
                            onNavigateSupport={() => setScreen('support')}
                            onRetakeOnboarding={() => setScreen('login')}
                        />
                    )}
                    {activeTab === 'chat' && <CoachChatView intake={intakeData} />}
                </>
            )}

            {/* 7. Sub-Screens & Coach Portal */}
            {screen === 'coachPortal' && (
                <CoachPortalView
                    localIntake={intakeData}
                    isOwner={isOwner}
                    userEmail={clientEmail}
                    onSwitchToClient={() => {
                        setScreen('main')
                        setActiveTab('hub')
                    }}
                    onSignOut={() => setScreen('login')}
                />
            )}
            {screen === 'plans' && (
                <PlansSubscriptionView onBack={() => setScreen('main')} />
            )}
            {screen === 'support' && (
                <HelpSupportView onBack={() => setScreen('main')} />
            )}
            {screen === 'clinicalPlan' && (() => {
                const planInput = {
                    fullName: intakeData.fullName || 'faisalmonaf75',
                    dob: intakeData.dob,
                    age: intakeData.age || 29,
                    sex: (intakeData.sex as 'Male' | 'Female') || 'Male',
                    weightKg: intakeData.weightKg || 76,
                    heightCm: intakeData.heightCm || 178,
                    activityLevel: intakeData.activityLevel || 'Moderately Active (Moderate exercise 3-5 days/week)',
                    dietaryPreference: (intakeData.dietaryPreference as any) || 'omnivore',
                    primaryGoal: intakeData.primaryGoal || 'lose_fat',
                    primaryNutritionGoal: intakeData.primaryNutritionGoal,
                    commitmentScale: intakeData.commitmentScale,
                    healthConditions: intakeData.healthConditions || [],
                    medicalConditionsText: intakeData.medicalConditionsText,
                    medicationsText: intakeData.medications,
                    allergies: intakeData.allergies || [],
                    otherAllergies: intakeData.otherAllergies,
                    exerciseDaysPerWeek: intakeData.exerciseDaysPerWeek,
                    exerciseTypes: intakeData.exerciseTypes,
                    dietaryHabitsRating: intakeData.dietaryHabitsRating,
                    consumptionFrequency: intakeData.consumptionFrequency,
                    wakeUpTime: intakeData.wakeUpTime,
                    bedTime: intakeData.bedtime,
                    waterIntake: intakeData.waterIntake,
                    dietaryRestrictionsText: intakeData.culturalRestrictions,
                }
                const currentPlan = generateAutomatedNutritionPlan(planInput)
                return (
                    <AutomatedPlanView
                        plan={currentPlan}
                        onBack={() => setScreen('main')}
                        onAdoptPlan={() => {
                            db.profile
                                .update('local', {
                                    calorieTarget: currentPlan.clientSummary.dailyTargetCalories,
                                    proteinTargetG: currentPlan.clientSummary.macroTargets.proteinG,
                                })
                                .catch(() => {})
                            setScreen('main')
                            setActiveTab('hub')
                        }}
                        onRetakeAssessment={() => setScreen('questionnaire')}
                    />
                )
            })()}

            {/* 8. Weekly Check-In Modal Flow (5 Screens) */}
            {showCheckInModal && (
                <WeeklyCheckInModal
                    onClose={() => setShowCheckInModal(false)}
                    onComplete={handleCheckInComplete}
                    prevWeightKg={latestCheckIn?.weightKg ?? (intakeData.weightKg || 75.0)}
                    prevWaistCm={latestCheckIn?.waistCm ?? 84.0}
                    currentCalories={protocol.dailyTargets.calories}
                    currentProtein={protocol.dailyTargets.protein}
                    currentCarbs={protocol.dailyTargets.carbs}
                    currentFat={protocol.dailyTargets.fat}
                    tdee={Math.round((intakeData.weightKg || 75) * 34)}
                    weeksInDeficit={latestCheckIn?.weeksInDeficit ?? 4}
                />
            )}

            {/* Persistent Bottom Navigation for In-App Tabs */}
            <BottomNav
                activeTab={activeTab}
                onTabChange={(tab) => {
                    setActiveTab(tab)
                    if (screen !== 'main') setScreen('main')
                }}
                visible={isBottomNavVisible}
            />
        </MobileFrame>
    )
}
