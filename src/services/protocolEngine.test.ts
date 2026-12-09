import { describe, it, expect } from 'vitest'
import { recommendProtocolFromIntake } from './protocolEngine'

describe('recommendProtocolFromIntake', () => {
    it('recommends maternal for lactating or pregnancy conditions', () => {
        const res = recommendProtocolFromIntake({ healthConditions: ['lactating'] })
        expect(res.trackId).toBe('maternal')
    })

    it('recommends clinical for diabetes, thyroid, hypertension, or cholesterol', () => {
        const res = recommendProtocolFromIntake({ healthConditions: ['diabetes'] })
        expect(res.trackId).toBe('clinical')

        const resText = recommendProtocolFromIntake({ medicalConditionsText: 'PCOS and insulin resistance' })
        expect(resText.trackId).toBe('clinical')
    })

    it('recommends rehab for joint limitations or injury keywords', () => {
        const res = recommendProtocolFromIntake({ jointLimitations: ['Knee Pain'] })
        expect(res.trackId).toBe('rehab')
    })

    it('recommends combat for combat sport exercise types', () => {
        const res = recommendProtocolFromIntake({ exerciseTypes: ['Boxing / MMA'] })
        expect(res.trackId).toBe('combat')
    })

    it('recommends athletic as the balanced default for general or undecided users', () => {
        const res = recommendProtocolFromIntake({ primaryGoal: 'lose_fat', exerciseDaysPerWeek: 2 })
        expect(res.trackId).toBe('athletic')
    })
})
