import { describe, it, expect } from 'vitest'
import { parseMealText, analyzeMealPhoto } from './chatMealParser'
import type { IntakeDiagnostics } from '../types'

describe('Chat Meal Parser & Clinical Photo Analyzer', () => {
    it('parses explicit grams and culinary units accurately against the 56-food database', () => {
        const result = parseMealText('200g chicken breast, 150g brown rice and 1 tbsp olive oil')

        expect(result.items.length).toBe(3)
        expect(result.isProtocolCompliant).toBe(true)

        const chicken = result.items.find((i) => i.food.name.includes('Chicken Breast'))
        expect(chicken?.grams).toBe(200)
        expect(chicken?.protein).toBe(62)

        const rice = result.items.find((i) => i.food.name.includes('Brown Rice'))
        expect(rice?.grams).toBe(150)

        const oil = result.items.find((i) => i.food.name.includes('Olive Oil'))
        expect(oil?.grams).toBe(15) // 1 tbsp = 15g

        expect(result.totalCalories).toBeGreaterThan(500)
    })

    it('converts piece counts like eggs and roti into accurate gram portions', () => {
        const result = parseMealText('3 whole eggs, 2 roti')
        const eggs = result.items.find((i) => i.food.name.includes('Whole Eggs'))
        const roti = result.items.find((i) => i.food.name.includes('Roti'))

        expect(eggs?.grams).toBe(150) // 3 * 50g
        expect(roti?.grams).toBe(80) // 2 * 40g
    })

    it('flags ADA Low-GI and Allergy warnings when logged food conflicts with client intake', () => {
        const diabeticDairyAllergic: IntakeDiagnostics = {
            age: 42,
            sex: 'Male',
            weightKg: 82,
            heightCm: 175,
            activityLevel: 'Lightly Active',
            dietaryPreference: 'vegetarian',
            healthConditions: ['diabetes'],
            allergies: ['Dairy/Lactose'],
        }

        const result = parseMealText('100g paneer and 150g white rice', diabeticDairyAllergic)

        expect(result.isProtocolCompliant).toBe(false)
        expect(result.clinicalWarnings.some((w) => w.includes('Allergy Alert'))).toBe(true)
        expect(result.clinicalWarnings.some((w) => w.includes('ADA Low-GI Alert'))).toBe(true)
    })

    it('analyzes uploaded meal photos using caption or dietary profile', () => {
        const veganIntake: IntakeDiagnostics = {
            age: 28,
            sex: 'Female',
            weightKg: 60,
            heightCm: 165,
            activityLevel: 'Moderately Active',
            dietaryPreference: 'vegan',
        }

        const withCaption = analyzeMealPhoto('lunch.jpg', '100g tofu and 150g lentils', veganIntake)
        expect(withCaption.items.some((i) => i.food.name.includes('Tofu'))).toBe(true)
        expect(withCaption.items.some((i) => i.food.name.includes('Lentils'))).toBe(true)

        const withoutCaption = analyzeMealPhoto('plate.jpg', '', veganIntake)
        expect(withoutCaption.items.length).toBeGreaterThan(0)
        expect(withoutCaption.totalCalories).toBeGreaterThan(300)
    })
})
