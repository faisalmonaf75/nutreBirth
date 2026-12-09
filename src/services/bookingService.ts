export type ServiceType = 'coach' | 'physio' | 'phlebotomy' | 'physician'

export interface BookingServiceOption {
    id: string
    type: ServiceType
    title: string
    specialist: string
    credentials: string
    phone: string
    email: string
    bookingLink?: string
    clinicLocation: string
    bio?: string
    description: string
    icon: string
    durationMin: number
    priceLabel: string
    modes: string[]
    prepNote?: string
}

export interface EventItem {
    id: string
    title: string
    dateLabel: string
    timeSlot: string
    locationOrMode: string
    eventLink: string
    photoUrl: string
    description: string
    booked: boolean
}

export interface Appointment {
    id: string
    confirmationCode: string
    serviceType: ServiceType
    serviceTitle: string
    specialist: string
    specialistId?: string
    specialistContact?: string
    clientName?: string
    clientEmail?: string
    icon: string
    dateIso: string // YYYY-MM-DD
    dateLabel: string
    timeSlot: string
    mode: string
    address?: string
    notes?: string
    status: 'confirmed' | 'cancelled'
    createdAt: string
}

export const DEFAULT_SPECIALISTS: BookingServiceOption[] = [
    {
        id: 'spec_coach_1',
        type: 'coach',
        title: 'Nutrition & Athletic Coach',
        specialist: 'Coach Arjun Mehta',
        credentials: 'MSc Sports Nutrition • ISSN-SNS',
        phone: '+91 98765 43210',
        email: 'arjun.coach@nutrebirth.com',
        clinicLocation: 'NutReBirth Telehealth Studio / Indiranagar Hub',
        bio: 'Specializes in body recomposition, macro periodization, and metabolic refeeds.',
        description: 'Bi-weekly progress review, macro adjustments & adherence audit.',
        icon: '🏋️',
        durationMin: 30,
        priceLabel: 'Included',
        modes: ['HD Video Call', 'In-App Audio'],
    },
    {
        id: 'spec_doc_1',
        type: 'physician',
        title: 'Clinical Physician / MD',
        specialist: 'Dr. Vikram Rao, MD',
        credentials: 'Internal Medicine & Endocrinology',
        phone: '+91 98201 11223',
        email: 'dr.vikram@nutrebirth.com',
        clinicLocation: 'MedCore Specialty Clinic, Sector 14',
        bio: 'Metabolic syndrome, diabetes, thyroid & lipid panel management.',
        description: 'Medical clearance, medication review & biomarker interpretation.',
        icon: '🩺',
        durationMin: 30,
        priceLabel: 'Clinical Tier',
        modes: ['Telehealth Video', 'Clinic Consultation'],
    },
    {
        id: 'spec_physio_1',
        type: 'physio',
        title: 'Sports Physiotherapist',
        specialist: 'Dr. Sarah Mitchell, DPT',
        credentials: 'Orthopedic & Sports Rehab',
        phone: '+91 99100 55442',
        email: 'sarah.physio@nutrebirth.com',
        clinicLocation: 'ActiveMotion Rehab Center & Home Care',
        bio: 'Corrective biomechanics, joint pain recovery & posture screening.',
        description: 'Joint mobility, pain rehab, posture & gait evaluation.',
        icon: '🦴',
        durationMin: 45,
        priceLabel: 'Included',
        modes: ['Video Assessment', 'Clinic Visit', 'Home Visit'],
    },
    {
        id: 'spec_lab_1',
        type: 'phlebotomy',
        title: 'Phlebotomist (Blood Lab)',
        specialist: 'Metabolic Diagnostics Lab',
        credentials: 'NABL Certified Home Phlebotomy',
        phone: '+91 1800 202 8899',
        email: 'labs@nutrebirth.com',
        clinicLocation: 'Home Sample Pickup / City Diagnostic Hub',
        bio: 'Doorstep fasted blood draws with 24-hour digital biomarker sync.',
        description: 'Home collection for HbA1c, Lipid, Thyroid TSH, Vit D & B12.',
        icon: '🩸',
        durationMin: 15,
        priceLabel: 'Lab Covered',
        modes: ['Home Sample Collection', 'Partner Lab Walk-in'],
        prepNote: 'Fasted 8–10 hours recommended (plain water is allowed).',
    },
]

export const DEFAULT_EVENTS: EventItem[] = [
    {
        id: 'evt_1',
        title: 'Sunday Metabolic Run & Hydration Clinic',
        dateLabel: 'Sun, Nov 29',
        timeSlot: '06:30 AM',
        locationOrMode: 'Cubbon Park / Live Stream',
        eventLink: 'https://nutrebirth.com/events/metabolic-run',
        photoUrl: '',
        description: '5K Zone-2 community run followed by electrolyte & recovery meal prep demo.',
        booked: false,
    },
    {
        id: 'evt_2',
        title: 'Low-GI & High-Protein Meal Prep Masterclass',
        dateLabel: 'Wed, Dec 2',
        timeSlot: '07:00 PM',
        locationOrMode: 'Zoom Live Workshop',
        eventLink: 'https://nutrebirth.com/events/low-gi-workshop',
        photoUrl: '',
        description: 'Live cooking & macro calibration session using the 56-food clinical dataset.',
        booked: false,
    },
]

export const DEFAULT_TIME_SLOTS = [
    '07:30 AM',
    '09:00 AM',
    '11:00 AM',
    '02:00 PM',
    '04:00 PM',
    '06:30 PM',
]

const APPOINTMENTS_KEY = 'nutrebirth_appointments_v1'
const SPECIALISTS_KEY = 'nutrebirth_specialists_v1'
const EVENTS_KEY = 'nutrebirth_events_v1'

let memoryAppointments: Appointment[] = []
let memorySpecialists: BookingServiceOption[] | null = null
let memoryEvents: EventItem[] | null = null

export function getUpcomingDates(days = 7): Array<{ iso: string; label: string; shortDay: string; dayNum: string }> {
    const result: Array<{ iso: string; label: string; shortDay: string; dayNum: string }> = []
    const base = new Date()

    for (let i = 0; i < days; i++) {
        const d = new Date(base)
        d.setDate(base.getDate() + i)
        const iso = d.toISOString().slice(0, 10)
        const shortDay = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-US', { weekday: 'short' })
        const dayNum = String(d.getDate())
        const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
        result.push({ iso, label, shortDay, dayNum })
    }
    return result
}

// ---------------------------------------------------------
// Specialists CRUD (Coaches, Doctors, Physio, Phlebotomists)
// ---------------------------------------------------------
export function loadSpecialists(): BookingServiceOption[] {
    try {
        if (typeof localStorage === 'undefined') {
            return memorySpecialists ?? DEFAULT_SPECIALISTS
        }
        const raw = localStorage.getItem(SPECIALISTS_KEY)
        if (!raw) return DEFAULT_SPECIALISTS
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SPECIALISTS
    } catch {
        return memorySpecialists ?? DEFAULT_SPECIALISTS
    }
}

export function saveSpecialists(list: BookingServiceOption[]): void {
    memorySpecialists = list
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(SPECIALISTS_KEY, JSON.stringify(list))
        }
    } catch {
        // ignore storage errors
    }
}

export function upsertSpecialist(spec: BookingServiceOption): BookingServiceOption[] {
    const current = loadSpecialists()
    const exists = current.some((s) => s.id === spec.id)
    const updated = exists ? current.map((s) => (s.id === spec.id ? spec : s)) : [spec, ...current]
    saveSpecialists(updated)
    return updated
}

export function deleteSpecialist(id: string): BookingServiceOption[] {
    const updated = loadSpecialists().filter((s) => s.id !== id)
    saveSpecialists(updated)
    return updated
}

// ---------------------------------------------------------
// Events CRUD (Editable Event Booking Slots with Links & Photos)
// ---------------------------------------------------------
export function loadEvents(): EventItem[] {
    try {
        if (typeof localStorage === 'undefined') {
            return memoryEvents ?? DEFAULT_EVENTS
        }
        const raw = localStorage.getItem(EVENTS_KEY)
        if (!raw) return DEFAULT_EVENTS
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : DEFAULT_EVENTS
    } catch {
        return memoryEvents ?? DEFAULT_EVENTS
    }
}

export function saveEvents(list: EventItem[]): void {
    memoryEvents = list
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(EVENTS_KEY, JSON.stringify(list))
        }
    } catch {
        // ignore storage errors
    }
}

export function upsertEvent(evt: EventItem): EventItem[] {
    const current = loadEvents()
    const exists = current.some((e) => e.id === evt.id)
    const updated = exists ? current.map((e) => (e.id === evt.id ? evt : e)) : [evt, ...current]
    saveEvents(updated)
    return updated
}

export function deleteEvent(id: string): EventItem[] {
    const updated = loadEvents().filter((e) => e.id !== id)
    saveEvents(updated)
    return updated
}

export function toggleEventBooking(id: string): EventItem[] {
    const updated = loadEvents().map((e) => (e.id === id ? { ...e, booked: !e.booked } : e))
    saveEvents(updated)
    return updated
}

// ---------------------------------------------------------
// Appointments Lifecycle
// ---------------------------------------------------------
export function loadAppointments(): Appointment[] {
    try {
        if (typeof localStorage === 'undefined') {
            return memoryAppointments
        }
        const raw = localStorage.getItem(APPOINTMENTS_KEY)
        if (!raw) return []
        return JSON.parse(raw)
    } catch {
        return memoryAppointments
    }
}

export function saveAppointments(list: Appointment[]): void {
    memoryAppointments = list
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(list))
        }
    } catch {
        // ignore storage errors
    }
}

export function isSlotBooked(
    appointments: Appointment[],
    serviceType: ServiceType,
    dateIso: string,
    timeSlot: string,
    excludeId?: string
): boolean {
    return appointments.some(
        (a) =>
            a.status === 'confirmed' &&
            a.serviceType === serviceType &&
            a.dateIso === dateIso &&
            a.timeSlot === timeSlot &&
            a.id !== excludeId
    )
}

export function createAppointment(params: {
    serviceId?: string
    serviceType: ServiceType
    dateIso: string
    dateLabel: string
    timeSlot: string
    mode: string
    address?: string
    notes?: string
    clientName?: string
    clientEmail?: string
}): { ok: boolean; appointment?: Appointment; error?: string } {
    const specialists = loadSpecialists()
    const service =
        (params.serviceId ? specialists.find((s) => s.id === params.serviceId) : undefined) ||
        specialists.find((s) => s.type === params.serviceType)
    if (!service) {
        return { ok: false, error: 'Unknown consultation specialist.' }
    }

    const existing = loadAppointments()
    if (isSlotBooked(existing, params.serviceType, params.dateIso, params.timeSlot)) {
        return { ok: false, error: 'This time slot is already booked. Please choose another slot.' }
    }

    if (params.mode.toLowerCase().includes('home') && (!params.address || params.address.trim().length < 5)) {
        return { ok: false, error: 'Please enter a valid home visit address.' }
    }

    const codeNum = Math.floor(1000 + Math.random() * 9000)
    const appointment: Appointment = {
        id: `apt_${Date.now()}`,
        confirmationCode: `NRB-${codeNum}`,
        serviceType: service.type,
        serviceTitle: service.title,
        specialist: service.specialist,
        specialistId: service.id,
        specialistContact: `${service.phone} • ${service.email}`,
        clientName: params.clientName?.trim() || undefined,
        clientEmail: params.clientEmail?.trim() || undefined,
        icon: service.icon,
        dateIso: params.dateIso,
        dateLabel: params.dateLabel,
        timeSlot: params.timeSlot,
        mode: params.mode,
        address: params.address?.trim() || undefined,
        notes: params.notes?.trim() || undefined,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
    }

    const updated = [appointment, ...existing]
    saveAppointments(updated)
    return { ok: true, appointment }
}

export function rescheduleAppointment(
    id: string,
    newDateIso: string,
    newDateLabel: string,
    newTimeSlot: string
): { ok: boolean; appointment?: Appointment; error?: string } {
    const existing = loadAppointments()
    const target = existing.find((a) => a.id === id)
    if (!target) return { ok: false, error: 'Appointment not found.' }

    if (isSlotBooked(existing, target.serviceType, newDateIso, newTimeSlot, id)) {
        return { ok: false, error: 'Selected slot is already occupied.' }
    }

    const updatedList = existing.map((a) =>
        a.id === id
            ? { ...a, dateIso: newDateIso, dateLabel: newDateLabel, timeSlot: newTimeSlot, status: 'confirmed' as const }
            : a
    )
    saveAppointments(updatedList)
    return { ok: true, appointment: updatedList.find((a) => a.id === id) }
}

export function cancelAppointment(id: string): Appointment[] {
    const existing = loadAppointments()
    const updated = existing.map((a) => (a.id === id ? { ...a, status: 'cancelled' as const } : a))
    saveAppointments(updated)
    return updated
}
