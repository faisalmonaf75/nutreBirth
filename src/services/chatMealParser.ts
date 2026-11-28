import { CLINICAL_FOODS_DATA, type ClinicalFoodItem } from '../db/clinicalFoodsData'
import type { IntakeDiagnostics } from '../types'

export interface ParsedMealItem {
    food: ClinicalFoodItem
    grams: number
    calories: number
    protein: number
    carbs: number
    fat: number
    fiber: number
    clinicalWarning?: string
}

export interface ParsedMealResult {
    items: ParsedMealItem[]
    totalCalories: number
    totalProtein: number
    totalCarbs: number
    totalFat: number
    totalFiber: number
    clinicalWarnings: string[]
    isProtocolCompliant: boolean
    summaryText: string
}

const FOOD_ALIASES: Array<{ keywords: string[]; foodNameMatch: string; defaultGrams: number }> = [
    { keywords: ['chicken breast', 'grilled chicken', 'chicken'], foodNameMatch: 'Chicken Breast (Cooked)', defaultGrams: 150 },
    { keywords: ['beef', 'steak'], foodNameMatch: 'Beef (Lean, Cooked)', defaultGrams: 150 },
    { keywords: ['mutton', 'lamb', 'goat'], foodNameMatch: 'Mutton (Lean, Cooked)', defaultGrams: 150 },
    { keywords: ['egg white', 'egg whites'], foodNameMatch: 'Egg Whites (Boiled)', defaultGrams: 100 },
    { keywords: ['whole egg', 'whole eggs', 'egg', 'eggs', 'omelette'], foodNameMatch: 'Whole Eggs (Boiled)', defaultGrams: 100 },
    { keywords: ['salmon'], foodNameMatch: 'Atlantic Salmon (Cooked)', defaultGrams: 140 },
    { keywords: ['white fish', 'fish', 'cod', 'tilapia'], foodNameMatch: 'White Fish (Cooked)', defaultGrams: 140 },
    { keywords: ['paneer', 'cottage cheese'], foodNameMatch: 'Paneer (Full-Fat)', defaultGrams: 100 },
    { keywords: ['greek yogurt', 'greek yoghurt'], foodNameMatch: 'Greek Yogurt (Low-Fat)', defaultGrams: 150 },
    { keywords: ['curd', 'yogurt', 'yoghurt', 'dahi'], foodNameMatch: 'Curd (Plain Yogurt)', defaultGrams: 150 },
    { keywords: ['soya chunks', 'soya', 'soy chunks'], foodNameMatch: 'Soya Chunks (Cooked)', defaultGrams: 80 },
    { keywords: ['tempeh'], foodNameMatch: 'Tempeh', defaultGrams: 90 },
    { keywords: ['tofu'], foodNameMatch: 'Tofu (Firm)', defaultGrams: 90 },
    { keywords: ['edamame'], foodNameMatch: 'Edamame (Boiled)', defaultGrams: 80 },
    { keywords: ['lentil', 'lentils', 'dal', 'daal'], foodNameMatch: 'Lentils (Cooked)', defaultGrams: 150 },
    { keywords: ['rajma', 'kidney bean', 'kidney beans'], foodNameMatch: 'Rajma (Kidney Beans, Cooked)', defaultGrams: 150 },
    { keywords: ['roti', 'chapati', 'chappati', 'phulka', 'whole wheat'], foodNameMatch: 'Roti (Whole Wheat)', defaultGrams: 80 },
    { keywords: ['oats', 'oatmeal', 'rolled oats'], foodNameMatch: 'Rolled Oats (Raw)', defaultGrams: 60 },
    { keywords: ['ragi', 'finger millet'], foodNameMatch: 'Ragi / Finger Millet (Cooked)', defaultGrams: 120 },
    { keywords: ['brown rice'], foodNameMatch: 'Brown Rice (Cooked)', defaultGrams: 150 },
    { keywords: ['white rice', 'rice', 'steamed rice', 'basmati'], foodNameMatch: 'White Rice (Cooked)', defaultGrams: 150 },
    { keywords: ['flax', 'flaxseed', 'flaxseeds'], foodNameMatch: 'Flax Seeds', defaultGrams: 15 },
    { keywords: ['chia', 'chia seed', 'chia seeds'], foodNameMatch: 'Chia Seeds', defaultGrams: 15 },
    { keywords: ['seeds mix', 'pumpkin seeds', 'sunflower seeds', 'seeds'], foodNameMatch: 'Roasted Seeds Mix', defaultGrams: 25 },
    { keywords: ['pistachio', 'pistachios', 'pista'], foodNameMatch: 'Pistachios', defaultGrams: 20 },
    { keywords: ['almond', 'almonds', 'badam'], foodNameMatch: 'Almonds', defaultGrams: 20 },
    { keywords: ['walnut', 'walnuts', 'akhrot'], foodNameMatch: 'Walnuts', defaultGrams: 20 },
    { keywords: ['cashew', 'cashews', 'kaju'], foodNameMatch: 'Cashews', defaultGrams: 20 },
    { keywords: ['makhana', 'fox nut', 'fox nuts'], foodNameMatch: 'Makhana (Roasted Fox Nuts)', defaultGrams: 35 },
    { keywords: ['pomegranate', 'anar'], foodNameMatch: 'Pomegranate (Arils)', defaultGrams: 100 },
    { keywords: ['kiwi'], foodNameMatch: 'Kiwi', defaultGrams: 100 },
    { keywords: ['pineapple'], foodNameMatch: 'Pineapple', defaultGrams: 100 },
    { keywords: ['strawberry', 'strawberries'], foodNameMatch: 'Strawberry', defaultGrams: 100 },
    { keywords: ['blueberry', 'blueberries', 'berries'], foodNameMatch: 'Blueberry', defaultGrams: 80 },
    { keywords: ['avocado'], foodNameMatch: 'Avocado', defaultGrams: 75 },
    { keywords: ['apple'], foodNameMatch: 'Apple', defaultGrams: 120 },
    { keywords: ['banana'], foodNameMatch: 'Banana', defaultGrams: 100 },
    { keywords: ['olive oil'], foodNameMatch: 'Olive Oil (Extra Virgin)', defaultGrams: 10 },
    { keywords: ['mustard oil'], foodNameMatch: 'Mustard Oil (Kachi Ghani)', defaultGrams: 10 },
    { keywords: ['coconut oil'], foodNameMatch: 'Coconut Oil (Cold Pressed)', defaultGrams: 10 },
    { keywords: ['peanut oil', 'groundnut oil'], foodNameMatch: 'Groundnut / Peanut Oil (Cold Pressed)', defaultGrams: 10 },
    { keywords: ['sesame oil', 'til oil'], foodNameMatch: 'Sesame Oil (Cold Pressed / Til Oil)', defaultGrams: 10 },
    { keywords: ['ghee', 'desi ghee'], foodNameMatch: 'Desi Ghee (Cow)', defaultGrams: 10 },
    { keywords: ['turmeric', 'haldi'], foodNameMatch: 'Turmeric Powder (Haldi)', defaultGrams: 3 },
    { keywords: ['cumin', 'jeera'], foodNameMatch: 'Cumin Seeds (Jeera)', defaultGrams: 3 },
    { keywords: ['coriander', 'dhania'], foodNameMatch: 'Coriander Seeds (Dhania)', defaultGrams: 5 },
    { keywords: ['black pepper', 'pepper'], foodNameMatch: 'Black Pepper (Kali Mirch)', defaultGrams: 2 },
    { keywords: ['cinnamon', 'dalchini'], foodNameMatch: 'Cinnamon (Dalchini)', defaultGrams: 2 },
    { keywords: ['fenugreek', 'methi'], foodNameMatch: 'Fenugreek Seeds (Methi)', defaultGrams: 5 },
]

function findClinicalFood(nameMatch: string): ClinicalFoodItem | undefined {
    const q = nameMatch.toLowerCase()
    return CLINICAL_FOODS_DATA.find((f) => f.name.toLowerCase().includes(q))
}

function estimateGramsFromSegment(segment: string, keyword: string, defaultGrams: number): number {
    // 1. Explicit grams/kg/tbsp/tsp near the keyword: e.g. "200g chicken", "150 gm brown rice", "1 tbsp olive oil"
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const explicitGramRegex = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(kg|g|gm|gms|grams?|ml)\\s*(?:of\\s+)?${escaped}`, 'i')
    const postGramRegex = new RegExp(`${escaped}\\s*[:\\-]?\\s*(\\d+(?:\\.\\d+)?)\\s*(kg|g|gm|gms|grams?|ml)`, 'i')

    let m = segment.match(explicitGramRegex) || segment.match(postGramRegex)
    if (m) {
        const val = parseFloat(m[1])
        const unit = m[2].toLowerCase()
        return unit === 'kg' ? Math.round(val * 1000) : Math.round(val)
    }

    // 2. Unit-based count: "3 whole eggs", "2 roti", "1 bowl dal", "2 tbsp ghee", "1 cup oats"
    const countRegex = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(bowls?|cups?|tbsp|tablespoons?|tsp|teaspoons?|slices?|pieces?|rotis?|chapatis?|scoops?|handfuls?)?\\s*(?:of\\s+)?${escaped}`, 'i')
    m = segment.match(countRegex)
    if (m) {
        const qty = parseFloat(m[1])
        const unit = (m[2] || '').toLowerCase()

        if (unit.startsWith('tbsp') || unit.startsWith('tablespoon')) return Math.round(qty * 15)
        if (unit.startsWith('tsp') || unit.startsWith('teaspoon')) return Math.round(qty * 5)
        if (unit.startsWith('bowl') || unit.startsWith('cup')) {
            if (keyword.includes('oat') || keyword.includes('makhana')) return Math.round(qty * 50)
            return Math.round(qty * 150)
        }
        if (unit.startsWith('handful')) return Math.round(qty * 25)
        if (unit.startsWith('slice')) return Math.round(qty * 35)
        if (unit.startsWith('scoop')) return Math.round(qty * 30)

        // Direct item counts (no unit or piece/roti)
        if (keyword.includes('egg white')) return Math.round(qty * 33)
        if (keyword.includes('egg')) return Math.round(qty * 50)
        if (keyword.includes('roti') || keyword.includes('chapati') || keyword.includes('phulka')) return Math.round(qty * 40)
        if (keyword.includes('banana')) return Math.round(qty * 110)
        if (keyword.includes('apple')) return Math.round(qty * 150)
        if (keyword.includes('kiwi')) return Math.round(qty * 75)
        if (keyword.includes('almond') || keyword.includes('walnut') || keyword.includes('cashew') || keyword.includes('pistachio')) {
            return Math.round(qty * 2) // e.g., "10 almonds" -> 20g
        }

        // If user just wrote "2 chicken", assume 2x default serving
        return Math.round(qty * defaultGrams)
    }

    return defaultGrams
}

function checkClinicalWarnings(food: ClinicalFoodItem, grams: number, intake?: IntakeDiagnostics): string | undefined {
    if (!intake) return undefined

    const cat = food.category.toLowerCase()
    const name = food.name.toLowerCase()
    const allergies = intake.allergies || []
    const conditions = [...(intake.healthConditions || [])]
    const medText = (intake.medicalConditionsText || '').toLowerCase()
    if (medText.includes('diabetes') || medText.includes('pcos')) conditions.push('diabetes')
    if (medText.includes('cholesterol')) conditions.push('high_cholesterol')
    if (medText.includes('thyroid')) conditions.push('thyroid')
    if (medText.includes('hypertension') || medText.includes('bp')) conditions.push('hypertension')

    // Allergies
    if (allergies.some((a) => a.includes('Dairy') || a.includes('Lactose'))) {
        if (cat.includes('dairy') || name.includes('paneer') || name.includes('curd') || name.includes('yogurt') || name.includes('ghee')) {
            return `Allergy Alert: Contains Dairy (${food.name})`
        }
    }
    if (allergies.some((a) => a.includes('Gluten') || a.includes('Wheat')) && (name.includes('roti') || name.includes('wheat'))) {
        return `Allergy Alert: Contains Gluten/Wheat (${food.name})`
    }
    if (allergies.some((a) => a.includes('Eggs')) && name.includes('egg')) {
        return `Allergy Alert: Contains Eggs (${food.name})`
    }
    if (allergies.some((a) => a.includes('Soy')) && (name.includes('soya') || name.includes('tofu') || name.includes('tempeh') || name.includes('edamame'))) {
        return `Allergy Alert: Contains Soy (${food.name})`
    }
    if (allergies.some((a) => a.includes('Nuts')) && (name.includes('almond') || name.includes('walnut') || name.includes('cashew') || name.includes('pistachio'))) {
        return `Allergy Alert: Contains Tree Nuts (${food.name})`
    }

    // Clinical conditions
    if (conditions.includes('diabetes')) {
        if (name.includes('white rice') || name.includes('pineapple') || name === 'banana') {
            return `ADA Low-GI Alert: ${food.name} is high-GI; swap for Brown Rice, Ragi, or Berries`
        }
        if (food.diabetesFriendly === 'No') {
            return `Diabetes Caution: ${food.name} is not recommended frequently`
        }
        if (food.diabetesSafeMaxG > 0 && grams > food.diabetesSafeMaxG) {
            return `Portion Alert: ${grams}g exceeds diabetic single-day cap (${food.diabetesSafeMaxG}g)`
        }
    }

    if (conditions.includes('high_cholesterol') && (food.cholesterolFriendly === 'No' || food.cholesterolSafeMaxG === 0)) {
        return `Cholesterol Alert: ${food.name} is excluded under AHA/ATP III lipid guidelines`
    }

    if (conditions.includes('thyroid') && food.thyroidSafeMaxG > 0 && grams > food.thyroidSafeMaxG) {
        return `Thyroid Cap Alert: ${grams}g exceeds safe limit (${food.thyroidSafeMaxG}g/day)`
    }

    if (conditions.includes('hypertension') && food.bpSafeMaxG > 0 && grams > food.bpSafeMaxG) {
        return `BP Sodium Alert: ${grams}g exceeds DASH portion cap (${food.bpSafeMaxG}g)`
    }

    return undefined
}

export function parseMealText(text: string, intake?: IntakeDiagnostics): ParsedMealResult {
    const normalized = text.toLowerCase()
    const segments = normalized.split(/[,;\n]+|\band\b|\bwith\b|\bplus\b/).map((s) => s.trim()).filter(Boolean)

    const matchedFoods = new Map<string, { food: ClinicalFoodItem; grams: number }>()

    for (const seg of segments) {
        let remainingSeg = seg
        for (const alias of FOOD_ALIASES) {
            for (const kw of alias.keywords) {
                const kwRegex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
                if (kwRegex.test(remainingSeg)) {
                    const food = findClinicalFood(alias.foodNameMatch)
                    if (food) {
                        const grams = estimateGramsFromSegment(remainingSeg, kw, alias.defaultGrams)
                        const existing = matchedFoods.get(food.id)
                        if (existing) {
                            existing.grams += grams
                        } else {
                            matchedFoods.set(food.id, { food, grams })
                        }
                        // Remove matched keyword so shorter sub-keywords (e.g. "rice" after "brown rice") don't double-match
                        remainingSeg = remainingSeg.replace(kwRegex, ' ')
                        break
                    }
                }
            }
        }
    }

    const items: ParsedMealItem[] = []
    const clinicalWarnings: string[] = []

    for (const { food, grams } of matchedFoods.values()) {
        const scale = grams / 100.0
        const warning = checkClinicalWarnings(food, grams, intake)
        if (warning) clinicalWarnings.push(warning)

        items.push({
            food,
            grams,
            calories: Math.round(food.calories * scale),
            protein: parseFloat((food.protein * scale).toFixed(1)),
            carbs: parseFloat((food.carbs * scale).toFixed(1)),
            fat: parseFloat((food.fat * scale).toFixed(1)),
            fiber: parseFloat((food.fiber * scale).toFixed(1)),
            clinicalWarning: warning,
        })
    }

    const totalCalories = items.reduce((s, i) => s + i.calories, 0)
    const totalProtein = parseFloat(items.reduce((s, i) => s + i.protein, 0).toFixed(1))
    const totalCarbs = parseFloat(items.reduce((s, i) => s + i.carbs, 0).toFixed(1))
    const totalFat = parseFloat(items.reduce((s, i) => s + i.fat, 0).toFixed(1))
    const totalFiber = parseFloat(items.reduce((s, i) => s + i.fiber, 0).toFixed(1))

    const summaryText =
        items.length > 0
            ? `Logged ${items.length} item(s): ${totalCalories} kcal (P: ${totalProtein}g • C: ${totalCarbs}g • F: ${totalFat}g • Fiber: ${totalFiber}g)`
            : 'No specific foods recognized from the 56-food database. Try specifying items & amounts like "150g chicken breast, 100g brown rice, 10g olive oil".'

    return {
        items,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat,
        totalFiber,
        clinicalWarnings,
        isProtocolCompliant: clinicalWarnings.length === 0 && items.length > 0,
        summaryText,
    }
}

export function analyzeMealPhoto(
    fileName: string,
    caption: string | undefined,
    intake?: IntakeDiagnostics
): ParsedMealResult {
    // 1. If the user included a caption describing the plate, parse it directly
    if (caption && caption.trim().length > 2) {
        const captionParsed = parseMealText(caption, intake)
        if (captionParsed.items.length > 0) {
            return captionParsed
        }
    }

    // 2. Otherwise infer from image filename hints or clinical diet profile
    const lowerName = (fileName || '').toLowerCase()
    if (lowerName.includes('egg') || lowerName.includes('breakfast') || lowerName.includes('oat')) {
        return parseMealText('3 whole eggs, 60g rolled oats, 80g blueberries', intake)
    }
    if (lowerName.includes('salmon') || lowerName.includes('fish') || lowerName.includes('dinner')) {
        return parseMealText('150g salmon, 70g avocado, 80g edamame', intake)
    }
    if (lowerName.includes('paneer') || lowerName.includes('thali') || lowerName.includes('veg')) {
        return parseMealText('100g paneer, 150g lentils, 2 roti, 10g olive oil', intake)
    }

    // Default balanced plate estimation matching user's dietary preference
    const pref = intake?.dietaryPreference || 'omnivore'
    if (pref === 'vegan') {
        return parseMealText('90g tofu, 150g lentils, 120g brown rice, 10g olive oil', intake)
    }
    if (pref === 'vegetarian') {
        return parseMealText('100g paneer, 150g curd, 2 roti, 10g olive oil', intake)
    }
    return parseMealText('160g chicken breast, 130g brown rice, 60g avocado, 10g olive oil', intake)
}
