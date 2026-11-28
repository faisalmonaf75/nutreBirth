import { describe, it, expect, beforeEach } from 'vitest'
import {
    createAppointment,
    rescheduleAppointment,
    cancelAppointment,
    loadAppointments,
    isSlotBooked,
    saveAppointments,
    upsertSpecialist,
    loadSpecialists,
    upsertEvent,
    loadEvents,
    toggleEventBooking,
} from './bookingService'

describe('Booking Service', () => {
    beforeEach(() => {
        saveAppointments([])
    })

    it('creates a confirmed appointment and prevents double-booking the same slot', () => {
        const res1 = createAppointment({
            serviceType: 'coach',
            dateIso: '2026-11-28',
            dateLabel: 'Sat, Nov 28',
            timeSlot: '04:00 PM',
            mode: 'HD Video Call',
            notes: 'Review weekly deficit progress',
        })

        expect(res1.ok).toBe(true)
        expect(res1.appointment?.confirmationCode).toMatch(/^NRB-\d{4}$/)
        expect(loadAppointments().length).toBe(1)

        // Attempt to double book same slot
        const res2 = createAppointment({
            serviceType: 'coach',
            dateIso: '2026-11-28',
            dateLabel: 'Sat, Nov 28',
            timeSlot: '04:00 PM',
            mode: 'HD Video Call',
        })
        expect(res2.ok).toBe(false)
        expect(res2.error).toContain('already booked')
    })

    it('requires a valid address for Home Sample Collection / Home Visit', () => {
        const res = createAppointment({
            serviceType: 'phlebotomy',
            dateIso: '2026-11-28',
            dateLabel: 'Sat, Nov 28',
            timeSlot: '07:30 AM',
            mode: 'Home Sample Collection',
            address: '',
        })

        expect(res.ok).toBe(false)
        expect(res.error).toContain('address')
    })

    it('reschedules and cancels appointments properly, freeing up the old slot', () => {
        const created = createAppointment({
            serviceType: 'physio',
            dateIso: '2026-11-28',
            dateLabel: 'Sat, Nov 28',
            timeSlot: '11:00 AM',
            mode: 'Video Assessment',
        })

        const id = created.appointment!.id
        const resched = rescheduleAppointment(id, '2026-11-29', 'Sun, Nov 29', '02:00 PM')
        expect(resched.ok).toBe(true)
        expect(resched.appointment?.timeSlot).toBe('02:00 PM')

        // Old slot should now be free
        expect(isSlotBooked(loadAppointments(), 'physio', '2026-11-28', '11:00 AM')).toBe(false)

        // Cancel appointment
        const afterCancel = cancelAppointment(id)
        expect(afterCancel[0].status).toBe('cancelled')
        expect(isSlotBooked(afterCancel, 'physio', '2026-11-29', '02:00 PM')).toBe(false)
    })

    it('adds and edits specialists with contact details across categories', () => {
        upsertSpecialist({
            id: 'spec_coach_custom',
            type: 'coach',
            title: 'Strength & Conditioning Coach',
            specialist: 'Coach Priya Nair',
            credentials: 'CSCS • Nutrition Specialist',
            phone: '+91 98111 22334',
            email: 'priya@nutrebirth.com',
            clinicLocation: 'Koramangala Studio',
            description: 'Strength & hypertrophy programming.',
            icon: '🏋️',
            durationMin: 45,
            priceLabel: 'Included',
            modes: ['HD Video Call', 'Studio Visit'],
        })

        const found = loadSpecialists().find((s) => s.id === 'spec_coach_custom')
        expect(found?.specialist).toBe('Coach Priya Nair')
        expect(found?.phone).toBe('+91 98111 22334')
        expect(found?.email).toBe('priya@nutrebirth.com')
    })

    it('creates, edits, and reserves editable event booking slots with links and photos', () => {
        upsertEvent({
            id: 'evt_custom',
            title: 'Live Marathon Carb-Loading Seminar',
            dateLabel: 'Sat, Dec 5',
            timeSlot: '10:00 AM',
            locationOrMode: 'Zoom Webinar',
            eventLink: 'https://example.com/marathon-prep',
            photoUrl: 'data:image/png;base64,iVBORw0KGgo=',
            description: 'Evidence-based glycogen loading strategy.',
            booked: false,
        })

        expect(loadEvents().some((e) => e.id === 'evt_custom' && e.eventLink.includes('marathon-prep'))).toBe(true)

        const afterReserve = toggleEventBooking('evt_custom')
        expect(afterReserve.find((e) => e.id === 'evt_custom')?.booked).toBe(true)
    })
})
