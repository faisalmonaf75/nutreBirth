import { describe, it, expect } from 'vitest'
import { isOwnerUser, OWNER_EMAIL } from './ownerAuthService'

describe('ownerAuthService', () => {
    it('allows the owner email (case-insensitive)', () => {
        expect(isOwnerUser(OWNER_EMAIL)).toBe(true)
        expect(isOwnerUser('FaisalMonaf75@Gmail.com')).toBe(true)
    })

    it('denies non-owner emails even if name matches', () => {
        expect(isOwnerUser('other.coach@nutrebirth.com', 'faisalmonaf75')).toBe(false)
        expect(isOwnerUser('client@example.com', 'Client')).toBe(false)
        expect(isOwnerUser('', '')).toBe(false)
    })
})
