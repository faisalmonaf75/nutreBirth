import { describe, it, expect } from 'vitest'
import {
    calculateBMR,
    calculateTDEE,
    calculateMacroTargets,
    generateAutomatedNutritionPlan,
    filterSuitableFoods,
} from './clinicalPlanEngine'
import { CLINICAL_FOODS_DATA } from '../db/clinicalFoodsData'

describe('Automated Clinical Nutrition Plan Engine', () => {
    it('calculates BMR and TDEE correctly via Mifflin-St Jeor', () => {
        // Male: 10 * 75 + 6.25 * 175 - 5 * 28 + 5 = 750 + 1093.75 - 140 + 5 = 1708.75 -> 1709
        const maleBmr = calculateBMR(75, 175, 28, 'Male')
        expect(maleBmr).toBe(1709)

        // Female: 10 * 60 + 6.25 * 165 - 5 * 30 - 161 = 600 + 1031.25 - 150 - 161 = 1320.25 -> 1320
        const femaleBmr = calculateBMR(60, 165, 30, 'Female')
        expect(femaleBmr).toBe(1320)

        const tdee = calculateTDEE(maleBmr, 'Moderately Active (Workout 3-4x/wk)')
        expect(tdee).toBe(Math.round(1709 * 1.55))
    })

    it('enforces High Cholesterol filter by excluding red meat with 0g safe limit', () => {
        const { suitableFoods, alerts } = filterSuitableFoods(
            CLINICAL_FOODS_DATA,
            'omnivore',
            ['high_cholesterol']
        )
        const hasBeef = suitableFoods.some((f) => f.name.toLowerCase().includes('beef'))
        const hasMutton = suitableFoods.some((f) => f.name.toLowerCase().includes('mutton'))

        expect(hasBeef).toBe(false)
        expect(hasMutton).toBe(false)
        expect(alerts.some((a) => a.includes('Cholesterol Protocol'))).toBe(true)
    })

    it('enforces Vegetarian filter by excluding all Non-Veg items', () => {
        const { suitableFoods } = filterSuitableFoods(
            CLINICAL_FOODS_DATA,
            'vegetarian',
            []
        )
        const nonVegFound = suitableFoods.some((f) => f.category.toLowerCase().includes('non-veg'))
        expect(nonVegFound).toBe(false)
    })

    it('enforces Vegan filter by excluding Non-Veg and Dairy', () => {
        const { suitableFoods } = filterSuitableFoods(
            CLINICAL_FOODS_DATA,
            'vegan',
            []
        )
        const nonVegFound = suitableFoods.some((f) => f.category.toLowerCase().includes('non-veg'))
        const dairyFound = suitableFoods.some((f) => f.category.toLowerCase().includes('dairy'))
        expect(nonVegFound).toBe(false)
        expect(dairyFound).toBe(false)
    })

    it('generates a full automated meal plan for a Diabetic client with clinical safeguards', () => {
        const plan = generateAutomatedNutritionPlan({
            age: 45,
            sex: 'Male',
            weightKg: 82,
            heightCm: 178,
            activityLevel: 'Lightly Active (Some walking)',
            dietaryPreference: 'omnivore',
            primaryGoal: 'lose_fat',
            healthConditions: ['diabetes'],
        })

        expect(plan.clientSummary.activeConditions).toContain('diabetes')
        expect(plan.meals.length).toBe(5)
        expect(plan.achievedDailyMacros.calories).toBeGreaterThan(1200)
        expect(plan.achievedDailyMacros.proteinG).toBeGreaterThan(80)

        // Check that Cinnamon or Methi is included as a functional insulin mimetic
        const allItems = plan.meals.flatMap((m) => m.items)
        const hasInsulinMimetic = allItems.some(
            (i) => i.food.name.includes('Cinnamon') || i.food.name.includes('Fenugreek')
        )
        expect(hasInsulinMimetic).toBe(true)

        // Check that antioxidant highlights exist
        expect(plan.antioxidantHighlights.length).toBeGreaterThan(0)
    })

    it('adds galactagogues and boosts calories for a Lactating Mother', () => {
        const plan = generateAutomatedNutritionPlan({
            age: 29,
            sex: 'Female',
            weightKg: 64,
            heightCm: 162,
            activityLevel: 'Moderately Active (Workout 3-4x/wk)',
            dietaryPreference: 'vegetarian',
            primaryGoal: 'maintain',
            healthConditions: ['lactating'],
        })

        expect(plan.clientSummary.activeConditions).toContain('lactating')
        expect(plan.clientSummary.dailyTargetCalories).toBeGreaterThan(plan.clientSummary.tdee)

        const allItems = plan.meals.flatMap((m) => m.items)
        const hasGalactagogue = allItems.some(
            (i) =>
                i.food.name.includes('Ragi') ||
                i.food.name.includes('Flax') ||
                i.food.name.includes('Fenugreek') ||
                i.food.name.includes('Cumin')
        )
        expect(hasGalactagogue).toBe(true)
    })

    it('processes all 19 questionnaire inputs including allergies, circadian rhythms, and lifestyle alerts', () => {
        const plan = generateAutomatedNutritionPlan({
            fullName: 'Alex Mercer',
            dob: '1995-06-15',
            age: 29,
            sex: 'Male',
            weightKg: 78,
            heightCm: 180,
            primaryNutritionGoal: 'Weight Loss (Fat Reduction)',
            commitmentScale: 9,
            activityLevel: 'Moderately Active (Moderate exercise 3-5 days/week)',
            exerciseDaysPerWeek: 4,
            exerciseTypes: ['Strength Training/Weightlifting', 'Cardio (Running, Cycling, Swimming)'],
            dietaryPreference: 'omnivore',
            dietaryHabitsRating: 4,
            medicalConditionsText: 'Diagnosed with Type 2 Diabetes and mild hypertension',
            medicationsText: 'Metformin 500mg, Amlodipine 5mg',
            allergies: ['Dairy/Lactose', 'Nuts (Specify which ones)'],
            consumptionFrequency: {
                fastFood: '3-4 Times',
                sugaryBeverages: '3-4 Times',
                processedSnacks: '1-2 Times',
                alcohol: '0 Times',
            },
            wakeUpTime: 'Before 6:00 AM',
            bedTime: '10:00 PM - Midnight',
            foodTrackingMethod: 'Logging on an app (e.g., MyFitnessPal)',
            waterIntake: '3.0 Liters / ~12 glasses',
            culturalRestrictions: 'None',
        })

        // Check client summary
        expect(plan.clientSummary.fullName).toBe('Alex Mercer')
        expect(plan.clientSummary.commitmentScale).toBe(9)
        expect(plan.clientSummary.waterIntakeTarget).toContain('3.0 Liters')

        // Check inferred medical conditions from free text
        expect(plan.clientSummary.activeConditions).toContain('diabetes')
        expect(plan.clientSummary.activeConditions).toContain('hypertension')

        // Check allergy filtering: Dairy & Nuts excluded
        expect(plan.clientSummary.allergiesApplied).toContain('Dairy/Lactose')
        expect(plan.clientSummary.allergiesApplied).toContain('Nuts (Specify which ones)')

        const allItems = plan.meals.flatMap((m) => m.items)
        const hasDairy = allItems.some(
            (i) => i.food.category.toLowerCase().includes('dairy') || i.food.name.toLowerCase().includes('paneer') || i.food.name.toLowerCase().includes('curd')
        )
        const hasNuts = allItems.some(
            (i) => i.food.category.toLowerCase().includes('nuts') || i.food.name.toLowerCase().includes('almond') || i.food.name.toLowerCase().includes('walnut')
        )
        expect(hasDairy).toBe(false)
        expect(hasNuts).toBe(false)

        // Check circadian meal schedule: for "Before 6:00 AM", breakfast should be 07:00 AM
        const breakfast = plan.meals.find((m) => m.name.toLowerCase().includes('breakfast'))
        expect(breakfast?.time).toBe('07:00 AM')

        // Check lifestyle alerts triggered by high fast food and sugary drink frequency
        expect(plan.clinicalAlerts.some((a) => a.includes('fast-food frequency'))).toBe(true)
        expect(plan.clinicalAlerts.some((a) => a.includes('sugary beverages'))).toBe(true)
    })

    it('applies 1.725x PAL multiplier and High-Protein (2.2g/kg) / High-Fat (32%) ISSN protocol for Highly Active Athletes', () => {
        const plan = generateAutomatedNutritionPlan({
            fullName: 'faisalmonaf75',
            age: 26,
            sex: 'Male',
            weightKg: 80,
            heightCm: 180,
            activityLevel: 'Very Active (Hard exercise 6-7 days/week)',
            exerciseDaysPerWeek: 6,
            exerciseTypes: ['Strength Training/Weightlifting', 'Cardio (Running, Cycling, Swimming)'],
            dietaryPreference: 'omnivore',
            primaryGoal: 'build_muscle',
            healthConditions: [],
        })

        // BMR = 10*80 + 6.25*180 - 5*26 + 5 = 800 + 1125 - 130 + 5 = 1800
        expect(plan.clientSummary.bmr).toBe(1800)
        expect(plan.clientSummary.activityMultiplier).toBe(1.725)
        expect(plan.clientSummary.tdee).toBe(Math.round(1800 * 1.725))
        expect(plan.clientSummary.isAthlete).toBe(true)
        expect(plan.clientSummary.proteinPerKg).toBe(2.2)
        expect(plan.clientSummary.macroTargets.proteinG).toBe(Math.round(80 * 2.2))
        // Fat should be ~32% of target calories
        const expectedFatG = Math.round((plan.clientSummary.dailyTargetCalories * 0.32) / 9)
        expect(plan.clientSummary.macroTargets.fatG).toBe(expectedFatG)
        expect(plan.clinicalAlerts.some((a) => a.includes('ISSN Athlete Protocol'))).toBe(true)
    })

    it('filters out high-GI foods (White Rice, Pineapple, Banana) for Diabetic clients per ADA Low-GI standards', () => {
        const { suitableFoods } = filterSuitableFoods(
            CLINICAL_FOODS_DATA,
            'omnivore',
            ['diabetes'],
            []
        )
        expect(suitableFoods.some((f) => f.name.includes('White Rice'))).toBe(false)
        expect(suitableFoods.some((f) => f.name.includes('Pineapple'))).toBe(false)
        expect(suitableFoods.some((f) => f.name === 'Banana')).toBe(false)
        expect(suitableFoods.some((f) => f.name.includes('Brown Rice'))).toBe(true)
        expect(suitableFoods.some((f) => f.name.includes('Ragi'))).toBe(true)
    })
})
