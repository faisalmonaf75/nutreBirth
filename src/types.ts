// Food stored in IndexedDB (used for meal logs)
export type DBFoodPer100g = {
    calories: number;
    protein: number;
    carbs?: number;
    fat?: number;
}

export type FoodItem = {
    id: string;                 // unique id used in meal logs
    name: string;
    per100g: DBFoodPer100g;     // macros per 100g
    defaultServing?: { label: string; grams: number };
    source?: string;
}

// Plan / seed food item (from plan_seed.json)
export type PlanFoodItem = {
    name: string;
    quantity: string;    // e.g. "120 g" or "2"
    protein: number;     // protein for the listed quantity
    carbs: number;
    fats: number;
    calories: number;

    fiber_g?: number;
    iron_mg?: number;
    sodium_mg?: number;
    calcium_mg?: number;
    magnesium_mg?: number;
    zinc_mg?: number;

    vitA_ug?: number;
    vitB1_mg?: number;
    vitB2_mg?: number;
    vitB3_mg?: number;
    vitB5_mg?: number;
    vitB6_mg?: number;
    vitB9_ug?: number;
    vitB12_ug?: number;
    vitC_mg?: number;
    vitD_IU?: number;
    vitE_mg?: number;
    vitK_ug?: number;

    keyAntioxidant?: string;
}

export type Meal = {
    mealNumber: number;
    items: PlanFoodItem[];
    total: {
        protein: number;
        carbs: number;
        fats: number;
        calories: number;
    };
};

export type DietPlan = {
    type: 'vegetarian' | 'non-vegetarian';
    calories: number;
    meals: Meal[];
};

export type PlanSeed = {
    dietPlans: DietPlan[];
}

/* ======================================================== */
/* NutReBirth Mobile Protocol Trajectory Engine Types       */
/* ======================================================== */

export type TrackId = 'clinical' | 'maternal' | 'athletic' | 'rehab' | 'combat';

export type NutritionRule = {
    type: 'EXCLUDE' | 'REQUIRE' | 'LIMIT' | 'PRIORITY';
    text: string;
    color: string;
}

export type ExerciseRule = {
    type: 'APPROVED' | 'VETOED' | 'PRIORITY' | 'MODIFIED';
    text: string;
    color: string;
}

export type MealProtocolItem = {
    meal: string;
    food: string;
    qty: string;
    macros: string;
}

export type WorkoutProtocolItem = {
    name: string;
    sets: string;
    notes: string;
}

export type TrackProtocolData = {
    id: TrackId;
    title: string;
    subtitle: string;
    icon: string;
    badgeColor: string;
    bgAccent: string;
    dailyTargets: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
    };
    refeedTargets?: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        extraCarbsG: number;
    };
    nutritionRules: NutritionRule[];
    exerciseRules: ExerciseRule[];
    mealPlans: MealProtocolItem[];
    workoutPlans: WorkoutProtocolItem[];
}

export type CheckInRecord = {
    id: string;
    date: string;
    weightKg: number;
    waistCm: number;
    dietCompliance: number; // 1-5
    trainingCompliance: number; // 1-5
    hunger: 'Manageable' | 'Distracting' | 'Starving';
    energy: 'Explosive' | 'Normal' | 'Drained';
    sleep: 'Deep' | 'Interrupted' | 'Poor';
    biofeedbackWarning: boolean;
    photosUploaded?: boolean;
    verdict: 'green' | 'blue' | 'orange';
    verdictTitle: string;
    verdictMessage: string;
    weeksInDeficit: number;
}

export type IntakeDiagnostics = {
    // 1. Full Name
    fullName?: string;
    // 2. Date of Birth & Age
    dateOfBirth?: string;
    age?: number;
    sex?: 'Male' | 'Female';
    // 3. Weight
    weightKg?: number;
    weightInput?: string;
    weightUnit?: 'kg' | 'lbs';
    // 4. Height
    heightCm?: number;
    heightInput?: string;
    heightUnit?: 'cm' | 'ft_in';
    // 5. Primary Nutrition Goal
    primaryNutritionGoal?: string;
    primaryGoal?: 'lose_fat' | 'build_muscle' | 'maintain' | 'recomp';
    // 6. Commitment Scale (1 to 10)
    commitmentScale?: number;
    // 7. Medical conditions & diagnosed diseases
    medicalConditionsText?: string;
    healthConditions?: Array<'diabetes' | 'thyroid' | 'hypertension' | 'high_cholesterol' | 'lactating' | 'senior'>;
    // 8. Medications and supplements
    medicationsText?: string;
    // 9 & 10. Food Allergies & Intolerances
    allergies?: string[];
    otherAllergiesText?: string;
    // 11. Typical daily activity level
    activityLevel?: string;
    // 12. Exercise days per week
    exerciseDaysPerWeek?: number;
    // 13. Types of exercise
    exerciseTypes?: string[];
    // 14. Current dietary habits rating (1 to 5)
    dietaryHabitsRating?: number;
    // 15. Weekly consumption frequencies
    consumptionFrequency?: {
        fastFood?: string;
        sugaryBeverages?: string;
        processedSnacks?: string;
        alcohol?: string;
    };
    // 16. Sleep and wake times
    wakeUpTime?: string;
    bedTime?: string;
    avgSleep?: string;
    // 17. Tracking method
    trackingMethod?: string;
    // 18. Water intake
    waterIntake?: string;
    // 19. Cultural / religious restrictions
    dietaryRestrictionsText?: string;
    dietaryPreference?: string;

    // Lifestyle & Biometrics
    stressMood?: string;
    jointLimitations?: string[];
    wearables?: string[];
    assignedCoachId?: string;
    assignedCoachName?: string;
}

// User Profile extended for NutReBirth
export type UserProfile = {
    id: 'local';
    name?: string;
    email?: string;
    heightCm: number;
    weightKg: number;
    age?: number;
    sex?: 'male' | 'female' | 'other';
    activityLevel: 'sedentary' | 'light' | 'moderate' | 'active';
    goal?: 'maintain' | 'build' | 'lose';
    calorieTarget?: number;
    proteinTargetG?: number;
    dietType?: 'vegetarian' | 'non-vegetarian';
    
    // New NutReBirth fields
    phone?: string;
    trackId?: TrackId;
    intake?: IntakeDiagnostics;
    medicalConsultTime?: string;
    coachBooked?: boolean;
    assignedCoachId?: string;
    assignedCoachName?: string;
    checkIns?: CheckInRecord[];
    refeedActive?: boolean;
    refeedDayEnabled?: boolean;
    connectedWearables?: WearableDevice[];
    lastTelemetry?: BiometricTelemetry;
}

/* ======================================================== */
/* Wearable & Real-Time Biometric Telemetry Types           */
/* ======================================================== */

export type WearableDeviceType =
    | 'apple_watch'
    | 'fitbit'
    | 'garmin'
    | 'whoop'
    | 'bluetooth_hr';

export type WearableConnectionStatus =
    | 'connected'
    | 'disconnected'
    | 'connecting'
    | 'streaming'
    | 'error';

export type WearableSyncProtocol =
    | 'web_bluetooth'
    | 'cloud_oauth'
    | 'healthkit_bridge'
    | 'simulated';

export type WearableDevice = {
    id: string;
    name: string;
    type: WearableDeviceType;
    status: WearableConnectionStatus;
    batteryLevel?: number;
    lastSyncTimestamp: number;
    isStreaming: boolean;
    syncProtocol: WearableSyncProtocol;
};

export type BiometricTelemetry = {
    id?: number;
    timestamp: number;
    heartRate: number;
    restingHeartRate?: number;
    hrvMs: number;
    steps: number;
    activeCalories: number;
    spo2?: number;
    respiratoryRate?: number;
    stressScore?: number;
    recoveryScore?: number;
    deviceType: WearableDeviceType;
};

export type HeartRateZone = 'resting' | 'fat_burn' | 'cardio' | 'peak';

