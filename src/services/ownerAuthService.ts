export const OWNER_EMAIL = 'faisalmonaf75@gmail.com'
export const OWNER_HANDLE = 'faisalmonaf75'

/**
 * Returns true only for the NutReBirth account owner (faisalmonaf75@gmail.com).
 * Used to restrict onboarding of doctors/coaches/physios and editing event links/contacts.
 */
export function isOwnerUser(email?: string, name?: string): boolean {
    const normalizedEmail = (email || '').trim().toLowerCase()
    if (normalizedEmail === OWNER_EMAIL) return true
    const normalizedName = (name || '').trim().toLowerCase()
    if (!normalizedEmail && normalizedName === OWNER_HANDLE) return true
    return false
}
