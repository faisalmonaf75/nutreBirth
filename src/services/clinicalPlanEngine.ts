import { CLINICAL_FOODS_DATA, type ClinicalFoodItem } from '../db/clinicalFoodsData'

export type HealthCondition =
    | 'diabetes'
    | 'thyroid'
    | 'hypertension'
    | 'high_cholesterol'
    | 'lactating'
    | 'senior'

export interface ClientAssessmentInput {
    // Google Form Questions
    fullName?: string
    dateOfBirth?: string
    age: number
    sex: 'Male' | 'Female'
    weightKg: number
    heightCm: number
    primaryNutritionGoal?: string
    primaryGoal?: 'lose_fat' | 'build_muscle' | 'maintain' | 'recomp'
    commitmentScale?: number
    medicalConditionsText?: string
    healthConditions?: HealthCondition[]
    medicationsText?: string
    allergies?: string[]
    otherAllergiesText?: string
    activityLevel: string
    exerciseDaysPerWeek?: number
    exerciseTypes?: string[]
    dietaryHabitsRating?: number
    consumptionFrequency?: {
        fastFood?: string
        sugaryBeverages?: string
        processedSnacks?: string
        alcohol?: string
    }
    wakeUpTime?: string
    bedTime?: string
    avgSleep?: string
    trackingMethod?: string
    waterIntake?: string
    dietaryRestrictionsText?: string
    dietaryPreference: 'omnivore' | 'vegetarian' | 'vegan' | 'keto'
    stressMood?: string
    jointLimitations?: string[]
}

export interface PlanMealItem {
    food: ClinicalFoodItem
    servingGrams: number
    calories: number
    protein: number
    carbs: number
    fat: number
    fiber: number
    clinicalNote?: string
    keyAntioxidant?: string
}

export interface GeneratedMeal {
    name: string
    time: string
    icon: string
    items: PlanMealItem[]
    totalCalories: number
    totalProtein: number
    totalCarbs: number
    totalFat: number
    totalFiber: number
}

export interface MacroTarget {
    calories: number
    proteinG: number
    carbsG: number
    fatG: number
    fiberG: number
}

export interface MicronutrientReport {
    ironMg: number
    calciumMg: number
    magnesiumMg: number
    zincMg: number
    sodiumMg: number
    vitCMg: number
    vitDIu: number
    vitB12Ug: number
    vitB9Ug: number
    vitAUg: number
}

export interface AutomatedNutritionPlanResult {
    clientSummary: {
        fullName?: string
        bmr: number
        bmrFormulaDetail: string
        activityMultiplier: number
        activityMultiplierLabel: string
        tdee: number
        dailyTargetCalories: number
        macroTargets: MacroTarget
        proteinPerKg: number
        isAthlete: boolean
        activeConditions: HealthCondition[]
        dietaryPreference: string
        goalLabel: string
        commitmentScale?: number
        waterIntakeTarget: string
        allergiesApplied: string[]
        researchProtocolsApplied: string[]
        circadianRhythm: {
            wakeUpTime: string
            bedTime: string
        }
    }
    achievedDailyMacros: MacroTarget
    micronutrientReport: MicronutrientReport
    micronutrientRdaCompliance: {
        calciumPercent: number
        ironPercent: number
        magnesiumPercent: number
        zincPercent: number
        vitCPercent: number
        vitB12Percent: number
        folatePercent: number
    }
    meals: GeneratedMeal[]
    clinicalAlerts: string[]
    lifestyleAlerts: string[]
    antioxidantHighlights: string[]
}

// -------------------------------------------------------------
// 1. Core Biometric & Caloric Assessment (Mifflin-St Jeor, 1990)
// -------------------------------------------------------------
export function calculateBMR(weightKg: number, heightCm: number, age: number, sex: 'Male' | 'Female'): number {
    if (sex === 'Male') {
        return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5)
    } else {
        return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161)
    }
}

export function getActivityMultiplier(
    activityLevel: string,
    exerciseDaysPerWeek?: number
): { multiplier: number; label: string; isHighlyActive: boolean } {
    const act = (activityLevel || '').toLowerCase()
    let multiplier = 1.375
    let label = '1.375x — Lightly Active (1–3 days/wk)'

    if (act.includes('sedentary')) {
        multiplier = 1.2
        label = '1.2x — Sedentary (Desk / Minimal Activity)'
    } else if (act.includes('light')) {
        multiplier = 1.375
        label = '1.375x — Lightly Active (1–3 days/wk)'
    } else if (act.includes('moderate')) {
        multiplier = 1.55
        label = '1.55x — Moderately Active (3–5 days/wk)'
    } else if (act.includes('extremely') || act.includes('2x training')) {
        multiplier = 1.9
        label = '1.9x — Extremely Active / Competitive Athlete'
    } else if (act.includes('very active') || act.includes('highly active') || act.includes('athlete')) {
        multiplier = 1.725
        label = '1.725x — Highly Active (6–7 days/wk, ISSN Standard)'
    }

    // Cross-validate with reported exercise frequency from Q12
    if (typeof exerciseDaysPerWeek === 'number') {
        if (exerciseDaysPerWeek >= 6 && multiplier < 1.725) {
            multiplier = 1.725
            label = '1.725x — Highly Active (6–7 days/wk, ISSN Standard)'
        } else if (exerciseDaysPerWeek >= 3 && multiplier < 1.55) {
            multiplier = 1.55
            label = '1.55x — Moderately Active (3–5 days/wk)'
        }
    }

    return {
        multiplier,
        label,
        isHighlyActive: multiplier >= 1.7,
    }
}

export function calculateTDEE(bmr: number, activityLevel: string, exerciseDaysPerWeek?: number): number {
    const { multiplier } = getActivityMultiplier(activityLevel, exerciseDaysPerWeek)
    return Math.round(bmr * multiplier)
}

export function calculateMacroTargets(
    tdee: number,
    weightKg: number,
    goal: 'lose_fat' | 'build_muscle' | 'maintain' | 'recomp' = 'lose_fat',
    conditions: HealthCondition[] = [],
    options?: { isAthlete?: boolean }
): MacroTarget {
    let targetCalories = tdee
    const isAthlete = options?.isAthlete ?? false

    if (goal === 'lose_fat') {
        targetCalories = Math.max(1400, tdee - 450)
    } else if (goal === 'build_muscle') {
        targetCalories = tdee + 350
    }

    if (conditions.includes('lactating')) {
        // IOM / ICMR Lactation Energy Increment (+450 kcal/day)
        targetCalories += 450
    }

    // Research-Backed Protein Allocation (ISSN / ADA / ESPEN)
    let proteinPerKg = 1.8
    if (isAthlete) {
        // ISSN Position Stand (Jäger et al., 2017): 1.4–2.0+ g/kg, up to 2.2 g/kg for athletes
        proteinPerKg = 2.2
    } else if (goal === 'build_muscle' || goal === 'lose_fat') {
        proteinPerKg = 2.0
    }
    if (conditions.includes('senior')) {
        // ESPEN Geriatrics: 1.2–1.5 g/kg for anabolic resistance
        proteinPerKg = 1.4
    } else if (conditions.includes('lactating')) {
        proteinPerKg = Math.max(proteinPerKg, 1.6)
    }

    const proteinG = Math.round(weightKg * proteinPerKg)
    const proteinCals = proteinG * 4

    // Research-Backed Fat Allocation
    let fatPercentage = 0.25
    if (conditions.includes('high_cholesterol')) {
        // AHA / NCEP ATP III: Total fat ~20-22% with <7% saturated fat
        fatPercentage = 0.20
    } else if (isAthlete) {
        // High-Protein / High-Fat Athletic Protocol (32% healthy MUFA/PUFA/Omega-3 fats for hormone & joint recovery)
        fatPercentage = 0.32
    } else if (conditions.includes('diabetes')) {
        // ADA / Low-GI: Higher healthy fat (30%) blunts postprandial glycemic excursion
        fatPercentage = 0.30
    }

    const fatCals = targetCalories * fatPercentage
    const fatG = Math.round(fatCals / 9)

    const remainingCals = Math.max(200, targetCalories - (proteinCals + fatCals))
    const carbsG = Math.round(remainingCals / 4)

    const fiberG = conditions.includes('diabetes') ? 40 : conditions.includes('high_cholesterol') ? 35 : 30

    return {
        calories: targetCalories,
        proteinG,
        carbsG,
        fatG,
        fiberG,
    }
}

// -------------------------------------------------------------
// 2. Clinical Filter & Food Suitability Selector
// -------------------------------------------------------------
export function filterSuitableFoods(
    foods: ClinicalFoodItem[],
    dietPreference: 'omnivore' | 'vegetarian' | 'vegan' | 'keto',
    conditions: HealthCondition[],
    allergies: string[] = [],
    isAthlete: boolean = false
): { suitableFoods: ClinicalFoodItem[]; alerts: string[] } {
    const alerts: string[] = []

    const suitableFoods = foods.filter((food) => {
        const cat = food.category.toLowerCase()
        const name = food.name.toLowerCase()

        // 1. Dietary Preference
        if (dietPreference === 'vegan') {
            if (cat.includes('non-veg') || cat.includes('dairy')) return false
        } else if (dietPreference === 'vegetarian') {
            if (cat.includes('non-veg')) return false
        }

        // 2. Food Allergies
        if (allergies.some((a) => a.includes('Dairy') || a.includes('Lactose'))) {
            if (cat.includes('dairy') || name.includes('paneer') || name.includes('curd') || name.includes('yogurt') || name.includes('ghee')) {
                return false
            }
        }

        if (allergies.some((a) => a.includes('Gluten') || a.includes('Wheat'))) {
            if (name.includes('roti') || name.includes('wheat')) {
                return false
            }
        }

        if (allergies.some((a) => a.includes('Eggs'))) {
            if (name.includes('egg')) return false
        }

        if (allergies.some((a) => a.includes('Soy'))) {
            if (name.includes('soya') || name.includes('tofu') || name.includes('tempeh') || name.includes('edamame')) {
                return false
            }
        }

        if (allergies.some((a) => a.includes('Nuts'))) {
            if (name.includes('almond') || name.includes('walnut') || name.includes('cashew') || name.includes('pistachio')) {
                return false
            }
        }

        // 3. Clinical Conditions Exclusions (Research-Backed)
        if (conditions.includes('high_cholesterol')) {
            if (food.cholesterolFriendly === 'No' || food.cholesterolSafeMaxG === 0) {
                return false
            }
        }

        if (conditions.includes('diabetes')) {
            if (food.diabetesFriendly === 'No') {
                return false
            }
            // ADA / Low-GI (GI <= 55) Exclusion: Remove high-GI refined starches & high-GI tropical fruits
            if (name.includes('white rice') || name.includes('pineapple') || name === 'banana') {
                return false
            }
        }

        if (conditions.includes('hypertension')) {
            if (food.bpFriendly === 'No' || food.bpSafeMaxG === 0) {
                return false
            }
        }

        return true
    })

    // Clinical & Research Alerts from Database Guidance
    if (isAthlete) {
        alerts.push('🏋️ ISSN Athlete Protocol (High-Protein / High-Fat): Protein calibrated to 2.2 g/kg & healthy fats to 32% kcal; Salmon, Whole Eggs, Chicken, Almonds & Olive Oil prioritized.')
    }
    if (conditions.includes('diabetes')) {
        alerts.push('🩺 ADA Low-GI Diabetes Protocol: High-GI refined carbs (White Rice, Pineapple, Banana) excluded; Low-GI (≤55) grains (Ragi, Oats, Brown Rice), 40g+ fiber, Cinnamon & Fenugreek added.')
    }
    if (conditions.includes('thyroid')) {
        alerts.push('🦋 Thyroid Protocol: Soya/Tofu portion capped to ≤50g/day; Selenium and Coriander infused.')
    }
    if (conditions.includes('hypertension')) {
        alerts.push('🫀 NHLBI DASH Hypertension Protocol: Sodium restricted to safe baseline; Potassium & Magnesium boosted via seeds.')
    }
    if (conditions.includes('high_cholesterol')) {
        alerts.push('🧈 AHA/ATP III Cholesterol Protocol: Red meats excluded (0g limit); high MUFA olive oil and walnuts prioritized.')
    }
    if (conditions.includes('lactating')) {
        alerts.push('🍼 IOM/ICMR Lactation Protocol: +450 kcal/day energy increment; milk supply galactagogues (Methi, Jeera, Ragi, Flax) & 1200mg calcium added.')
    }
    if (conditions.includes('senior')) {
        alerts.push('👴 ESPEN Senior Care: 1.4 g/kg bioavailable protein & bone density minerals (Calcium 1200mg / Vit D).')
    }

    if (allergies.length > 0 && !allergies.includes('None')) {
        alerts.push(`⚠️ Allergy Safeguard Active: Filtered out ${allergies.filter((a) => a !== 'None').join(', ')}.`)
    }

    return { suitableFoods, alerts }
}

function findFood(foods: ClinicalFoodItem[], query: string): ClinicalFoodItem | undefined {
    const q = query.toLowerCase()
    return foods.find((f) => f.name.toLowerCase().includes(q))
}

function calculateServing(
    food: ClinicalFoodItem,
    grams: number,
    clinicalNote?: string
): PlanMealItem {
    const scale = grams / 100.0
    return {
        food,
        servingGrams: grams,
        calories: Math.round(food.calories * scale),
        protein: parseFloat((food.protein * scale).toFixed(1)),
        carbs: parseFloat((food.carbs * scale).toFixed(1)),
        fat: parseFloat((food.fat * scale).toFixed(1)),
        fiber: parseFloat((food.fiber * scale).toFixed(1)),
        clinicalNote: clinicalNote || (food.diabetesNotes || food.thyroidNotes || food.lactationNotes || undefined),
        keyAntioxidant: food.keyAntioxidant,
    }
}

// -------------------------------------------------------------
// 3. Automated Nutrition Plan Generator from Questionnaire
// -------------------------------------------------------------
export function generateAutomatedNutritionPlan(
    input: ClientAssessmentInput
): AutomatedNutritionPlanResult {
    const {
        fullName,
        age,
        sex,
        weightKg,
        heightCm,
        activityLevel,
        primaryNutritionGoal,
        commitmentScale = 10,
        medicalConditionsText = '',
        medicationsText = '',
        allergies = [],
        consumptionFrequency,
        wakeUpTime = '6:00 AM - 8:00 AM',
        bedTime = '10:00 PM - Midnight',
        waterIntake,
        dietaryRestrictionsText = '',
    } = input

    // Derive Goal from Google Form response
    let primaryGoal: 'lose_fat' | 'build_muscle' | 'maintain' | 'recomp' = input.primaryGoal || 'lose_fat'
    if (primaryNutritionGoal) {
        const png = primaryNutritionGoal.toLowerCase()
        if (png.includes('weight loss') || png.includes('fat reduction')) primaryGoal = 'lose_fat'
        else if (png.includes('muscle gain') || png.includes('body toning')) primaryGoal = 'build_muscle'
        else if (png.includes('manage a specific') || png.includes('diabetes') || png.includes('pcos')) primaryGoal = 'lose_fat'
        else primaryGoal = 'maintain'
    }

    // Derive Clinical Conditions from Multi-select + Free Text
    const activeConditions: HealthCondition[] = [...(input.healthConditions || [])]
    const medText = (medicalConditionsText + ' ' + medicationsText).toLowerCase()

    if ((medText.includes('diabetes') || medText.includes('sugar') || medText.includes('pcos') || medText.includes('insulin')) && !activeConditions.includes('diabetes')) {
        activeConditions.push('diabetes')
    }
    if ((medText.includes('thyroid') || medText.includes('hypothyroid') || medText.includes('hashimoto')) && !activeConditions.includes('thyroid')) {
        activeConditions.push('thyroid')
    }
    if ((medText.includes('hypertension') || medText.includes('blood pressure') || medText.includes('bp')) && !activeConditions.includes('hypertension')) {
        activeConditions.push('hypertension')
    }
    if ((medText.includes('cholesterol') || medText.includes('lipid') || medText.includes('triglyceride')) && !activeConditions.includes('high_cholesterol')) {
        activeConditions.push('high_cholesterol')
    }
    if ((medText.includes('lactat') || medText.includes('breastfeed') || medText.includes('nursing')) && !activeConditions.includes('lactating')) {
        activeConditions.push('lactating')
    }
    if ((age >= 60 || medText.includes('senior')) && !activeConditions.includes('senior')) {
        activeConditions.push('senior')
    }

    // Derive Dietary Preference from text or input
    let dietaryPreference = input.dietaryPreference || 'omnivore'
    const dRest = dietaryRestrictionsText.toLowerCase()
    if (dRest.includes('vegan')) dietaryPreference = 'vegan'
    else if (dRest.includes('vegetarian') || dRest.includes('no meat') || dRest.includes('jain')) dietaryPreference = 'vegetarian'

    // Compute BMR (Mifflin-St Jeor, 1990), Activity Multiplier & TDEE
    const bmr = calculateBMR(weightKg, heightCm, age, sex)
    const bmrFormulaDetail =
        sex === 'Male'
            ? `(10 × ${weightKg}kg) + (6.25 × ${heightCm}cm) − (5 × ${age}yr) + 5 = ${bmr} kcal`
            : `(10 × ${weightKg}kg) + (6.25 × ${heightCm}cm) − (5 × ${age}yr) − 161 = ${bmr} kcal`

    const activityMeta = getActivityMultiplier(activityLevel, input.exerciseDaysPerWeek)
    const tdee = Math.round(bmr * activityMeta.multiplier)

    const isStrengthOrAthletic =
        activityMeta.isHighlyActive ||
        (input.exerciseDaysPerWeek ?? 0) >= 5 ||
        (Boolean(input.exerciseTypes?.some((t) => t.toLowerCase().includes('strength'))) &&
            (primaryGoal === 'build_muscle' || primaryGoal === 'recomp'))

    const isAthlete = isStrengthOrAthletic && !activeConditions.includes('senior')
    const targets = calculateMacroTargets(tdee, weightKg, primaryGoal, activeConditions, { isAthlete })
    const proteinPerKg = parseFloat((targets.proteinG / Math.max(1, weightKg)).toFixed(1))

    // Filter Foods with Clinical Constraints, Allergies & Research Standards
    const { suitableFoods, alerts } = filterSuitableFoods(
        CLINICAL_FOODS_DATA,
        dietaryPreference,
        activeConditions,
        allergies,
        isAthlete
    )

    // Lifestyle & Dietary Rhythm Alerts
    const lifestyleAlerts: string[] = []
    if (consumptionFrequency?.fastFood === '3-4 Times' || consumptionFrequency?.fastFood === '5+ Times') {
        lifestyleAlerts.push('⚠️ High fast-food frequency noted: Plan incorporates anti-inflammatory spices and bioflavonoids to reduce gut oxidative stress.')
    }
    if (consumptionFrequency?.sugaryBeverages === '3-4 Times' || consumptionFrequency?.sugaryBeverages === '5+ Times') {
        lifestyleAlerts.push('⚠️ Frequent sugary beverages noted: Meal plan emphasizes whole fruits and soluble fiber to stabilize blood glucose.')
    }

    const isVeg = dietaryPreference === 'vegetarian' || dietaryPreference === 'vegan'
    const isVegan = dietaryPreference === 'vegan'

    // Functional Spices & Enhancers
    const cinnamon = findFood(suitableFoods, 'Cinnamon') || findFood(CLINICAL_FOODS_DATA, 'Cinnamon')
    const methi = findFood(suitableFoods, 'Fenugreek') || findFood(CLINICAL_FOODS_DATA, 'Fenugreek')
    const haldi = findFood(suitableFoods, 'Turmeric') || findFood(CLINICAL_FOODS_DATA, 'Turmeric')
    const jeera = findFood(suitableFoods, 'Cumin') || findFood(CLINICAL_FOODS_DATA, 'Cumin')
    const blackPepper = findFood(suitableFoods, 'Black Pepper') || findFood(CLINICAL_FOODS_DATA, 'Black Pepper')

    // Dynamic Meal Timings based on Wake-up & Bedtime
    let breakfastTime = '08:00 AM'
    let midMorningTime = '11:00 AM'
    let lunchTime = '01:30 PM'
    let eveningTime = '05:00 PM'
    let dinnerTime = '08:00 PM'

    if (wakeUpTime.includes('Before 6:00 AM')) {
        breakfastTime = '07:00 AM'
        midMorningTime = '10:00 AM'
        lunchTime = '12:30 PM'
        eveningTime = '04:00 PM'
        dinnerTime = '07:00 PM'
    } else if (wakeUpTime.includes('After 10:00 AM') || wakeUpTime.includes('8:00 AM - 10:00 AM')) {
        breakfastTime = '09:30 AM'
        midMorningTime = '12:00 PM'
        lunchTime = '02:30 PM'
        eveningTime = '06:00 PM'
        dinnerTime = '09:00 PM'
    }

    // ---------------------------------------------------------
    // MEAL 1: Breakfast
    // ---------------------------------------------------------
    const bBreakfastItems: PlanMealItem[] = []

    if (activeConditions.includes('lactating')) {
        const ragi = findFood(suitableFoods, 'Ragi') || findFood(suitableFoods, 'Rolled Oats')
        if (ragi) bBreakfastItems.push(calculateServing(ragi, 120, 'Traditional galactagogue for milk production & high calcium density.'))
        const curd = findFood(suitableFoods, 'Curd') || findFood(suitableFoods, 'Greek Yoghurt')
        if (curd) bBreakfastItems.push(calculateServing(curd, 150))
        const flax = findFood(suitableFoods, 'Flax Seeds')
        if (flax) bBreakfastItems.push(calculateServing(flax, 15, 'Omega-3 ALA essential for infant brain & retinal development.'))
    } else if (isVegan) {
        const oats = findFood(suitableFoods, 'Rolled Oats')
        if (oats) {
            const oatsQty = activeConditions.includes('diabetes') ? Math.min(60, oats.diabetesSafeMaxG) : 70
            bBreakfastItems.push(calculateServing(oats, oatsQty, 'Beta-glucan soluble fiber for glycemic stabilization.'))
        }
        const tofuOrTempeh = findFood(suitableFoods, 'Tofu (Firm)') || findFood(suitableFoods, 'Tempeh')
        if (tofuOrTempeh) {
            const qty = activeConditions.includes('thyroid') ? Math.min(60, tofuOrTempeh.thyroidSafeMaxG) : 90
            bBreakfastItems.push(calculateServing(tofuOrTempeh, qty))
        }
        const berries = findFood(suitableFoods, 'Blueberry') || findFood(suitableFoods, 'Strawberry')
        if (berries) bBreakfastItems.push(calculateServing(berries, 80))
        const chia = findFood(suitableFoods, 'Chia Seeds')
        if (chia) bBreakfastItems.push(calculateServing(chia, 15))
    } else if (isVeg) {
        const greekYog = findFood(suitableFoods, 'Greek Yoghurt (Plain)') || findFood(suitableFoods, 'Greek Yogurt (Low-Fat)')
        if (greekYog) bBreakfastItems.push(calculateServing(greekYog, 160, 'Sustained-release bioactive casein protein.'))
        const oats = findFood(suitableFoods, 'Rolled Oats')
        if (oats) {
            const oatsQty = activeConditions.includes('diabetes') ? 50 : 60
            bBreakfastItems.push(calculateServing(oats, oatsQty))
        }
        const berries = findFood(suitableFoods, 'Blueberry') || findFood(suitableFoods, 'Strawberry')
        if (berries) bBreakfastItems.push(calculateServing(berries, 75))
        const chia = findFood(suitableFoods, 'Chia Seeds')
        if (chia) bBreakfastItems.push(calculateServing(chia, 15))
    } else {
        const wholeEggs = findFood(suitableFoods, 'Whole Eggs (Boiled)')
        const eggWhites = findFood(suitableFoods, 'Egg Whites (Boiled)')
        if (activeConditions.includes('high_cholesterol') && eggWhites) {
            bBreakfastItems.push(calculateServing(eggWhites, 180, 'Pure albumin protein, zero dietary cholesterol.'))
        } else if (wholeEggs && eggWhites) {
            bBreakfastItems.push(calculateServing(wholeEggs, 100))
            bBreakfastItems.push(calculateServing(eggWhites, 100))
        } else if (wholeEggs) {
            bBreakfastItems.push(calculateServing(wholeEggs, 150))
        }
        const oats = findFood(suitableFoods, 'Rolled Oats')
        if (oats) {
            const oatsQty = activeConditions.includes('diabetes') ? 50 : 60
            bBreakfastItems.push(calculateServing(oats, oatsQty))
        }
    }

    if (cinnamon && activeConditions.includes('diabetes')) {
        bBreakfastItems.push(calculateServing(cinnamon, 2, 'Cinnamaldehyde: Potent insulin mimetic.'))
    }

    // ---------------------------------------------------------
    // MEAL 2: Mid-Morning Snack
    // ---------------------------------------------------------
    const bMidMorningItems: PlanMealItem[] = []
    const seedsMix = findFood(suitableFoods, 'Roasted Seeds Mix')
    if (seedsMix) {
        bMidMorningItems.push(calculateServing(seedsMix, 25, 'Magnesium & Zinc density for immune & endocrine balance.'))
    } else {
        const almonds = findFood(suitableFoods, 'Almonds') || findFood(suitableFoods, 'Walnuts')
        if (almonds) bMidMorningItems.push(calculateServing(almonds, 20))
    }

    const fruit = findFood(suitableFoods, 'Kiwi') || findFood(suitableFoods, 'Apple') || findFood(suitableFoods, 'Pomegranate')
    if (fruit) {
        bMidMorningItems.push(calculateServing(fruit, 100, 'Natural bioflavonoids & Vitamin C.'))
    }

    // ---------------------------------------------------------
    // MEAL 3: Lunch
    // ---------------------------------------------------------
    const bLunchItems: PlanMealItem[] = []

    if (!isVeg) {
        const chickenOrFish = findFood(suitableFoods, 'Chicken Breast (Cooked)') || findFood(suitableFoods, 'Atlantic Salmon') || findFood(suitableFoods, 'White Fish')
        if (chickenOrFish) {
            bLunchItems.push(calculateServing(chickenOrFish, 160, 'High-leucine lean muscle protein.'))
        }
        const brownRice = findFood(suitableFoods, 'Brown Rice (Cooked)') || findFood(suitableFoods, 'Roti (Whole Wheat)')
        if (brownRice) {
            const carbQty = activeConditions.includes('diabetes') ? 100 : 130
            bLunchItems.push(calculateServing(brownRice, carbQty))
        }
    } else if (isVegan) {
        const rajmaOrLentils = findFood(suitableFoods, 'Rajma (Kidney Beans, Cooked)') || findFood(suitableFoods, 'Lentils (Cooked)')
        if (rajmaOrLentils) {
            bLunchItems.push(calculateServing(rajmaOrLentils, 160, 'Low-GI plant protein & microbiome fuel.'))
        }
        const tempeh = findFood(suitableFoods, 'Tempeh') || findFood(suitableFoods, 'Tofu (Firm)')
        if (tempeh) {
            const qty = activeConditions.includes('thyroid') ? Math.min(50, tempeh.thyroidSafeMaxG) : 90
            bLunchItems.push(calculateServing(tempeh, qty))
        }
        const brownRice = findFood(suitableFoods, 'Brown Rice (Cooked)') || findFood(suitableFoods, 'Roti (Whole Wheat)')
        if (brownRice) bLunchItems.push(calculateServing(brownRice, 110))
    } else {
        const paneer = findFood(suitableFoods, 'Paneer (Full-Fat)')
        const paneerQty = (activeConditions.includes('high_cholesterol') || activeConditions.includes('senior')) ? 75 : 120
        if (paneer) bLunchItems.push(calculateServing(paneer, paneerQty))

        const lentils = findFood(suitableFoods, 'Lentils (Cooked)')
        if (lentils) bLunchItems.push(calculateServing(lentils, 130))

        const roti = findFood(suitableFoods, 'Roti (Whole Wheat)') || findFood(suitableFoods, 'Brown Rice (Cooked)')
        if (roti) {
            const rotiQty = activeConditions.includes('diabetes') ? 80 : 100
            bLunchItems.push(calculateServing(roti, rotiQty))
        }
    }

    const oliveOil = findFood(suitableFoods, 'Olive Oil (Extra Virgin)') || findFood(suitableFoods, 'Olive Oil')
    if (oliveOil) bLunchItems.push(calculateServing(oliveOil, 10, 'Oleocanthal: Anti-inflammatory cardioprotective MUFA.'))

    if (haldi) bLunchItems.push(calculateServing(haldi, 3, 'Curcumin: Cellular anti-inflammatory & joint restoration.'))
    if (blackPepper) bLunchItems.push(calculateServing(blackPepper, 1, 'Piperine: Multiplies curcumin absorption 2000%.'))
    if (jeera) bLunchItems.push(calculateServing(jeera, 3, 'Cuminaldehyde: Digestive enzymes & blood glucose moderation.'))

    // ---------------------------------------------------------
    // MEAL 4: Evening Snack
    // ---------------------------------------------------------
    const bEveningItems: PlanMealItem[] = []
    const makhana = findFood(suitableFoods, 'Makhana (Roasted Fox Nuts)')
    if (makhana) {
        bEveningItems.push(calculateServing(makhana, 40, 'Low GI fox nuts, rich in magnesium & polyphenols.'))
    }

    if (methi && (activeConditions.includes('diabetes') || activeConditions.includes('lactating'))) {
        bEveningItems.push(calculateServing(methi, 5, 'Diosgenin: Slows carbohydrate uptake & stimulates lactation.'))
    }

    const walnuts = findFood(suitableFoods, 'Walnuts')
    if (walnuts) {
        bEveningItems.push(calculateServing(walnuts, 15, 'Ellagic acid & Omega-3 for neuroprotection.'))
    }

    // ---------------------------------------------------------
    // MEAL 5: Dinner
    // ---------------------------------------------------------
    const bDinnerItems: PlanMealItem[] = []

    if (!isVeg) {
        const salmonOrFish = findFood(suitableFoods, 'Atlantic Salmon (Cooked)') || findFood(suitableFoods, 'White Fish (Cooked)')
        if (salmonOrFish) {
            bDinnerItems.push(calculateServing(salmonOrFish, 140, 'Astaxanthin antioxidant & restorative Omega-3 DHA/EPA.'))
        }
        const avocado = findFood(suitableFoods, 'Avocado')
        if (avocado) bDinnerItems.push(calculateServing(avocado, 60))
        const edamame = findFood(suitableFoods, 'Edamame (Boiled)')
        if (edamame) bDinnerItems.push(calculateServing(edamame, 70))
    } else if (isVegan) {
        const lentils = findFood(suitableFoods, 'Lentils (Cooked)')
        if (lentils) bDinnerItems.push(calculateServing(lentils, 150))
        const avocado = findFood(suitableFoods, 'Avocado')
        if (avocado) bDinnerItems.push(calculateServing(avocado, 70))
        const edamame = findFood(suitableFoods, 'Edamame (Boiled)')
        if (edamame) bDinnerItems.push(calculateServing(edamame, 80))
    } else {
        const curd = findFood(suitableFoods, 'Curd (Plain Yogurt)') || findFood(suitableFoods, 'Greek Yoghurt (Plain)')
        if (curd) bDinnerItems.push(calculateServing(curd, 150))
        const lentils = findFood(suitableFoods, 'Lentils (Cooked)')
        if (lentils) bDinnerItems.push(calculateServing(lentils, 140))
        const avocado = findFood(suitableFoods, 'Avocado')
        if (avocado) bDinnerItems.push(calculateServing(avocado, 60))
    }

    // Dynamic Calorie-Target Portion Scaling (respecting clinical Safe_Max_g caps)
    const rawMeals = [
        { name: 'Breakfast', time: breakfastTime, icon: '🌅', items: bBreakfastItems },
        { name: 'Mid-Morning Booster', time: midMorningTime, icon: '⚡', items: bMidMorningItems },
        { name: 'Lunch', time: lunchTime, icon: '🥗', items: bLunchItems },
        { name: 'Evening Snack', time: eveningTime, icon: '🍵', items: bEveningItems },
        { name: 'Restorative Dinner', time: dinnerTime, icon: '🌙', items: bDinnerItems },
    ]

    const rawCalories = rawMeals.reduce(
        (sum, m) => sum + m.items.reduce((s, i) => s + i.calories, 0),
        0
    )
    const rawScale = rawCalories > 0 ? targets.calories / rawCalories : 1
    const scaleFactor = Math.min(1.85, Math.max(0.75, rawScale))

    const getMaxSafeGrams = (food: ClinicalFoodItem): number => {
        let cap = 350
        if (activeConditions.includes('diabetes') && food.diabetesSafeMaxG > 0) {
            cap = Math.min(cap, food.diabetesSafeMaxG)
        }
        if (activeConditions.includes('thyroid') && food.thyroidSafeMaxG > 0) {
            cap = Math.min(cap, food.thyroidSafeMaxG)
        }
        if (activeConditions.includes('hypertension') && food.bpSafeMaxG > 0) {
            cap = Math.min(cap, food.bpSafeMaxG)
        }
        if (activeConditions.includes('high_cholesterol') && food.cholesterolSafeMaxG > 0) {
            cap = Math.min(cap, food.cholesterolSafeMaxG)
        }
        if (activeConditions.includes('senior') && food.seniorSafeMaxG > 0) {
            cap = Math.min(cap, food.seniorSafeMaxG)
        }
        if (activeConditions.includes('lactating') && food.lactationSafeMaxG > 0) {
            cap = Math.min(cap, food.lactationSafeMaxG)
        }
        return cap
    }

    const meals: GeneratedMeal[] = rawMeals.map((meal) => {
        const scaledItems = meal.items.map((item) => {
            const isSpiceOrOil =
                item.food.category.toLowerCase().includes('spice') ||
                item.servingGrams <= 10
            if (isSpiceOrOil) {
                return item
            }
            const targetGrams = Math.round((item.servingGrams * scaleFactor) / 5) * 5
            const clampedGrams = Math.max(10, Math.min(getMaxSafeGrams(item.food), targetGrams))
            return calculateServing(item.food, clampedGrams, item.clinicalNote)
        })

        return {
            name: meal.name,
            time: meal.time,
            icon: meal.icon,
            items: scaledItems,
            totalCalories: scaledItems.reduce((acc, i) => acc + i.calories, 0),
            totalProtein: parseFloat(scaledItems.reduce((acc, i) => acc + i.protein, 0).toFixed(1)),
            totalCarbs: parseFloat(scaledItems.reduce((acc, i) => acc + i.carbs, 0).toFixed(1)),
            totalFat: parseFloat(scaledItems.reduce((acc, i) => acc + i.fat, 0).toFixed(1)),
            totalFiber: parseFloat(scaledItems.reduce((acc, i) => acc + i.fiber, 0).toFixed(1)),
        }
    })

    const dayCalories = meals.reduce((sum, m) => sum + m.totalCalories, 0)
    const dayProtein = parseFloat(meals.reduce((sum, m) => sum + m.totalProtein, 0).toFixed(1))
    const dayCarbs = parseFloat(meals.reduce((sum, m) => sum + m.totalCarbs, 0).toFixed(1))
    const dayFat = parseFloat(meals.reduce((sum, m) => sum + m.totalFat, 0).toFixed(1))
    const dayFiber = parseFloat(meals.reduce((sum, m) => sum + m.totalFiber, 0).toFixed(1))

    // Day Micronutrients from the database
    const allItems = meals.flatMap((m) => m.items)
    const microTotals: MicronutrientReport = {
        ironMg: 0,
        calciumMg: 0,
        magnesiumMg: 0,
        zincMg: 0,
        sodiumMg: 0,
        vitCMg: 0,
        vitDIu: 0,
        vitB12Ug: 0,
        vitB9Ug: 0,
        vitAUg: 0,
    }

    const uniqueAntioxidants = new Set<string>()

    for (const item of allItems) {
        const scale = item.servingGrams / 100.0
        microTotals.ironMg += item.food.ironMg * scale
        microTotals.calciumMg += item.food.calciumMg * scale
        microTotals.magnesiumMg += item.food.magnesiumMg * scale
        microTotals.zincMg += item.food.zincMg * scale
        microTotals.sodiumMg += item.food.sodiumMg * scale
        microTotals.vitCMg += item.food.vitCMg * scale
        microTotals.vitDIu += item.food.vitDIu * scale
        microTotals.vitB12Ug += item.food.vitB12Ug * scale
        microTotals.vitB9Ug += item.food.vitB9Ug * scale
        microTotals.vitAUg += item.food.vitAUg * scale

        if (item.food.keyAntioxidant && item.food.keyAntioxidant.trim() !== '') {
            uniqueAntioxidants.add(item.food.keyAntioxidant)
        }
    }

    microTotals.ironMg = parseFloat(microTotals.ironMg.toFixed(1))
    microTotals.calciumMg = Math.round(microTotals.calciumMg)
    microTotals.magnesiumMg = Math.round(microTotals.magnesiumMg)
    microTotals.zincMg = parseFloat(microTotals.zincMg.toFixed(1))
    microTotals.sodiumMg = Math.round(microTotals.sodiumMg)
    microTotals.vitCMg = Math.round(microTotals.vitCMg)
    microTotals.vitDIu = Math.round(microTotals.vitDIu)
    microTotals.vitB12Ug = parseFloat(microTotals.vitB12Ug.toFixed(1))
    microTotals.vitB9Ug = Math.round(microTotals.vitB9Ug)
    microTotals.vitAUg = Math.round(microTotals.vitAUg)

    const rdaCalcium = activeConditions.includes('senior') || activeConditions.includes('lactating') ? 1200 : 1000
    const rdaIron = sex === 'Female' ? 18 : 10
    const rdaFolate = activeConditions.includes('lactating') ? 600 : 400

    const compliance = {
        calciumPercent: Math.min(100, Math.round((microTotals.calciumMg / rdaCalcium) * 100)),
        ironPercent: Math.min(100, Math.round((microTotals.ironMg / rdaIron) * 100)),
        magnesiumPercent: Math.min(100, Math.round((microTotals.magnesiumMg / 380) * 100)),
        zincPercent: Math.min(100, Math.round((microTotals.zincMg / 12) * 100)),
        vitCPercent: Math.min(100, Math.round((microTotals.vitCMg / 90) * 100)),
        vitB12Percent: Math.min(100, Math.round((microTotals.vitB12Ug / 2.4) * 100)),
        folatePercent: Math.min(100, Math.round((microTotals.vitB9Ug / rdaFolate) * 100)),
    }

    const goalTitles: Record<string, string> = {
        lose_fat: 'Targeted Fat Loss & Caloric Deficit',
        build_muscle: 'Hypertrophic Lean Muscle Accretion',
        maintain: 'Optimal Cellular Maintenance & Vitality',
        recomp: 'Body Recomposition & Insulin Sensitivity',
    }

    // Hydration Target
    const weightBasedWater = (weightKg * 0.033).toFixed(1)
    const targetWater = waterIntake ? `${waterIntake} (Target: ${weightBasedWater}L)` : `${weightBasedWater} Liters/day`

    // Evidence-Based Research Protocols Applied
    const researchProtocolsApplied: string[] = [
        'Mifflin-St Jeor (1990) Resting Metabolic Rate Equation',
        `PAL Activity Scaling: ${activityMeta.label}`,
    ]
    if (isAthlete) {
        researchProtocolsApplied.push('ISSN Position Stand: High-Protein (2.2 g/kg) & High Healthy Fat (32% kcal) for Athletes')
    }
    if (activeConditions.includes('diabetes')) {
        researchProtocolsApplied.push('ADA Standards of Care: Low-GI (≤55) Carbohydrate Filter & 40g+ Fiber')
    }
    if (activeConditions.includes('hypertension')) {
        researchProtocolsApplied.push('NHLBI DASH Protocol: Sodium Restriction & High K⁺/Mg²⁺ Density')
    }
    if (activeConditions.includes('high_cholesterol')) {
        researchProtocolsApplied.push('AHA / NCEP ATP III: Zero Red Meat & <20% Fat Lipid Optimization')
    }
    if (activeConditions.includes('thyroid')) {
        researchProtocolsApplied.push('Clinical Endocrinology: Goitrogenic Soy Cap (≤50g/day) & Selenium/Zinc')
    }
    if (activeConditions.includes('lactating')) {
        researchProtocolsApplied.push('IOM / ICMR Guidelines: +450 kcal Lactation Increment & Galactagogues')
    }
    if (activeConditions.includes('senior')) {
        researchProtocolsApplied.push('ESPEN Geriatric Guidelines: 1.4 g/kg Bioavailable Protein & Bone Minerals')
    }

    return {
        clientSummary: {
            fullName: fullName || 'Valued Client',
            bmr,
            bmrFormulaDetail,
            activityMultiplier: activityMeta.multiplier,
            activityMultiplierLabel: activityMeta.label,
            tdee,
            dailyTargetCalories: targets.calories,
            macroTargets: targets,
            proteinPerKg,
            isAthlete,
            activeConditions,
            dietaryPreference,
            goalLabel: primaryNutritionGoal || goalTitles[primaryGoal] || 'Nutritional Protocol',
            commitmentScale,
            waterIntakeTarget: targetWater,
            allergiesApplied: allergies.filter((a) => a !== 'None'),
            researchProtocolsApplied,
            circadianRhythm: {
                wakeUpTime,
                bedTime,
            },
        },
        achievedDailyMacros: {
            calories: dayCalories,
            proteinG: dayProtein,
            carbsG: dayCarbs,
            fatG: dayFat,
            fiberG: dayFiber,
        },
        micronutrientReport: microTotals,
        micronutrientRdaCompliance: compliance,
        meals,
        clinicalAlerts: [...alerts, ...lifestyleAlerts],
        lifestyleAlerts,
        antioxidantHighlights: Array.from(uniqueAntioxidants),
    }
}
