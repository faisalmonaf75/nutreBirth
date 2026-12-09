import React, { useState, useMemo, useRef } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import BrandLogo from '../../components/common/BrandLogo'
import {
    DEFAULT_SPECIALISTS,
    DEFAULT_TIME_SLOTS,
    getUpcomingDates,
    loadAppointments,
    createAppointment,
    rescheduleAppointment,
    cancelAppointment,
    isSlotBooked,
    loadSpecialists,
    upsertSpecialist,
    deleteSpecialist,
    loadEvents,
    upsertEvent,
    deleteEvent,
    toggleEventBooking,
    type Appointment,
    type BookingServiceOption,
    type EventItem,
    type ServiceType,
} from '../../services/bookingService'
import { isOwnerUser, OWNER_EMAIL } from '../../services/ownerAuthService'

interface BookingPortalViewProps {
    isCoachMode?: boolean
    isOwner?: boolean
    clientName?: string
    clientEmail?: string
    onNavigatePlans: () => void
    onNavigateSupport: () => void
    onRetakeOnboarding: () => void
}

const CATEGORY_META: Record<ServiceType, { label: string; icon: string; badgeBg: string; badgeColor: string }> = {
    coach: { label: 'Coach', icon: '🏋️', badgeBg: '#ecfdf5', badgeColor: '#059669' },
    physician: { label: 'Doctor', icon: '🩺', badgeBg: '#eff6ff', badgeColor: '#1d4ed8' },
    physio: { label: 'Physio', icon: '🦴', badgeBg: '#fefce8', badgeColor: '#d97706' },
    phlebotomy: { label: 'Lab', icon: '🩸', badgeBg: '#fef2f2', badgeColor: '#dc2626' },
}

export default function BookingPortalView({
    isCoachMode = false,
    isOwner,
    clientName,
    clientEmail,
    onNavigatePlans,
    onNavigateSupport,
    onRetakeOnboarding,
}: BookingPortalViewProps) {
    const canManageDirectory = Boolean(isCoachMode && (isOwner ?? isOwnerUser(clientEmail, clientName)))
    const [appointments, setAppointments] = useState<Appointment[]>(() => loadAppointments())
    const [specialists, setSpecialists] = useState<BookingServiceOption[]>(() => loadSpecialists())
    const [events, setEvents] = useState<EventItem[]>(() => loadEvents())
    const [categoryFilter, setCategoryFilter] = useState<'all' | ServiceType>('all')

    // Appointment booking / reschedule modal state
    const [selectedService, setSelectedService] = useState<BookingServiceOption | null>(null)
    const [reschedulingApt, setReschedulingApt] = useState<Appointment | null>(null)
    const dates = useMemo(() => getUpcomingDates(7), [])
    const [selectedDateIso, setSelectedDateIso] = useState<string>(dates[0].iso)
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('09:00 AM')
    const [selectedMode, setSelectedMode] = useState<string>('')
    const [address, setAddress] = useState<string>('')
    const [notes, setNotes] = useState<string>('')
    const [errorMsg, setErrorMsg] = useState<string>('')
    const [bannerMsg, setBannerMsg] = useState<string>('')
    const [activeCallApt, setActiveCallApt] = useState<Appointment | null>(null)

    // Event add/edit modal state
    const [editingEvent, setEditingEvent] = useState<EventItem | null>(null)
    const eventPhotoInputRef = useRef<HTMLInputElement>(null)

    // Specialist add/edit modal state
    const [editingSpecialist, setEditingSpecialist] = useState<BookingServiceOption | null>(null)
    const [modesInput, setModesInput] = useState<string>('')

    const confirmedAppointments = appointments.filter((a) => a.status === 'confirmed')
    const filteredSpecialists =
        categoryFilter === 'all' ? specialists : specialists.filter((s) => s.type === categoryFilter)

    // ---------------------------------------------------------
    // Appointment Modal Handlers
    // ---------------------------------------------------------
    const openBookingModal = (service: BookingServiceOption) => {
        setReschedulingApt(null)
        setSelectedService(service)
        setSelectedDateIso(dates[0].iso)
        setSelectedMode(service.modes[0] || 'Video Call')
        setAddress('')
        setNotes('')
        setErrorMsg('')

        const firstOpen =
            DEFAULT_TIME_SLOTS.find((slot) => !isSlotBooked(appointments, service.type, dates[0].iso, slot)) ||
            DEFAULT_TIME_SLOTS[0]
        setSelectedTimeSlot(firstOpen)
    }

    const openRescheduleModal = (apt: Appointment) => {
        const service =
            specialists.find((s) => s.type === apt.serviceType) ||
            DEFAULT_SPECIALISTS.find((s) => s.type === apt.serviceType) ||
            specialists[0]
        setReschedulingApt(apt)
        setSelectedService(service)
        setSelectedDateIso(apt.dateIso)
        setSelectedTimeSlot(apt.timeSlot)
        setSelectedMode(apt.mode)
        setAddress(apt.address || '')
        setNotes(apt.notes || '')
        setErrorMsg('')
    }

    const closeBookingModal = () => {
        setSelectedService(null)
        setReschedulingApt(null)
        setErrorMsg('')
    }

    const handleConfirmBooking = (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedService) return

        const dateObj = dates.find((d) => d.iso === selectedDateIso) || { iso: selectedDateIso, label: selectedDateIso }

        if (reschedulingApt) {
            const res = rescheduleAppointment(reschedulingApt.id, dateObj.iso, dateObj.label, selectedTimeSlot)
            if (!res.ok) {
                setErrorMsg(res.error || 'Could not reschedule.')
                return
            }
            setAppointments(loadAppointments())
            setBannerMsg(
                `✓ Rescheduled ${reschedulingApt.serviceTitle} (${reschedulingApt.confirmationCode}) to ${dateObj.label} at ${selectedTimeSlot}.`
            )
            closeBookingModal()
            setTimeout(() => setBannerMsg(''), 5000)
            return
        }

        const res = createAppointment({
            serviceId: selectedService.id,
            serviceType: selectedService.type,
            dateIso: dateObj.iso,
            dateLabel: dateObj.label,
            timeSlot: selectedTimeSlot,
            mode: selectedMode || selectedService.modes[0],
            address,
            notes,
            clientName,
            clientEmail,
        })

        if (!res.ok) {
            setErrorMsg(res.error || 'Booking failed.')
            return
        }

        setAppointments(loadAppointments())
        setBannerMsg(
            `✓ Confirmed! ${selectedService.specialist} (${res.appointment?.confirmationCode}) booked for ${dateObj.label} at ${selectedTimeSlot}.`
        )
        closeBookingModal()
        setTimeout(() => setBannerMsg(''), 5000)
    }

    const handleCancelAppointment = (apt: Appointment) => {
        const updated = cancelAppointment(apt.id)
        setAppointments(updated)
        setBannerMsg(`Appointment ${apt.confirmationCode} (${apt.serviceTitle}) cancelled.`)
        setTimeout(() => setBannerMsg(''), 4000)
    }

    // ---------------------------------------------------------
    // Event Handlers (Editable Link + Photo + Booking)
    // ---------------------------------------------------------
    const openNewEventModal = () => {
        setEditingEvent({
            id: `evt_${Date.now()}`,
            title: '',
            dateLabel: 'Sat, Dec 5',
            timeSlot: '08:00 AM',
            locationOrMode: 'Live Webinar / Studio',
            eventLink: 'https://',
            photoUrl: '',
            description: '',
            booked: false,
        })
    }

    const handleEventPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !editingEvent) return
        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setEditingEvent({ ...editingEvent, photoUrl: reader.result })
            }
        }
        reader.readAsDataURL(file)
        e.target.value = ''
    }

    const handleSaveEvent = (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingEvent || !editingEvent.title.trim()) return
        const updated = upsertEvent(editingEvent)
        setEvents(updated)
        setBannerMsg(`✓ Event "${editingEvent.title}" saved.`)
        setEditingEvent(null)
        setTimeout(() => setBannerMsg(''), 4000)
    }

    // ---------------------------------------------------------
    // Specialist Directory Handlers (Coaches, Doctors, Physio, Lab)
    // ---------------------------------------------------------
    const openNewSpecialistModal = () => {
        const type: ServiceType = categoryFilter === 'all' ? 'coach' : categoryFilter
        const meta = CATEGORY_META[type]
        setModesInput('HD Video Call, Clinic Visit')
        setEditingSpecialist({
            id: `spec_${Date.now()}`,
            type,
            title: `${meta.label} Consultation`,
            specialist: '',
            credentials: '',
            phone: '',
            email: '',
            bookingLink: '',
            clinicLocation: '',
            bio: '',
            description: '',
            icon: meta.icon,
            durationMin: 30,
            priceLabel: 'Included',
            modes: ['HD Video Call', 'Clinic Visit'],
        })
    }

    const openEditSpecialistModal = (spec: BookingServiceOption) => {
        setModesInput(spec.modes.join(', '))
        setEditingSpecialist({ ...spec })
    }

    const handleSaveSpecialist = (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingSpecialist || !editingSpecialist.specialist.trim()) return
        const parsedModes = modesInput
            .split(',')
            .map((m) => m.trim())
            .filter(Boolean)
        const meta = CATEGORY_META[editingSpecialist.type]
        const toSave: BookingServiceOption = {
            ...editingSpecialist,
            icon: editingSpecialist.icon || meta.icon,
            modes: parsedModes.length > 0 ? parsedModes : ['HD Video Call'],
            description: editingSpecialist.description || editingSpecialist.bio || `${meta.label} specialist consultation.`,
        }
        const updated = upsertSpecialist(toSave)
        setSpecialists(updated)
        setBannerMsg(`✓ Saved ${toSave.specialist} (${meta.label}) to directory.`)
        setEditingSpecialist(null)
        setTimeout(() => setBannerMsg(''), 4000)
    }

    return (
        <div className="view-container">
            <header className="header">
                <div className="header-left">
                    <BrandLogo size={36} />
                    <div>
                        <h1 style={{ fontSize: 20 }}>Booking &amp; Events</h1>
                        <span style={{ fontSize: 10, color: 'var(--accent-green)', fontWeight: 700, textTransform: 'uppercase' }}>
                            {confirmedAppointments.length} Active Booking{confirmedAppointments.length === 1 ? '' : 's'} • {events.filter((e) => e.booked).length} Event{events.filter((e) => e.booked).length === 1 ? '' : 's'}
                        </span>
                    </div>
                </div>
            </header>

            <div className="content">
                {/* Confirmation Banner */}
                {bannerMsg && (
                    <div
                        style={{
                            background: '#ecfdf5',
                            border: '1.5px solid var(--accent-green)',
                            borderRadius: 12,
                            padding: '10px 12px',
                            marginBottom: 14,
                            fontSize: 12,
                            fontWeight: 700,
                            color: 'var(--accent-green)',
                        }}
                    >
                        {bannerMsg}
                    </div>
                )}

                {/* Active Video Room Banner */}
                {activeCallApt && (
                    <div
                        style={{
                            background: 'linear-gradient(135deg, #ecfdf5, #eff6ff)',
                            border: '1.5px solid var(--accent-blue)',
                            borderRadius: 14,
                            padding: '14px',
                            marginBottom: 16,
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-blue)', textTransform: 'uppercase' }}>
                                    🎥 Encrypted Telehealth Room Ready
                                </div>
                                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-main)', marginTop: 2 }}>
                                    {activeCallApt.specialist} • {activeCallApt.confirmationCode}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                                    Room ID: nutrebirth-{activeCallApt.confirmationCode.toLowerCase()}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveCallApt(null)}
                                style={{
                                    background: '#fee2e2',
                                    border: '1px solid #fca5a5',
                                    color: '#b91c1c',
                                    borderRadius: 8,
                                    padding: '6px 10px',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                Leave
                            </button>
                        </div>
                    </div>
                )}

                {/* ================================================================= */}
                {/* 1. UPCOMING APPOINTMENTS */}
                {/* ================================================================= */}
                {confirmedAppointments.length > 0 && (
                    <div style={{ marginBottom: 20 }}>
                        <div className="section-title" style={{ marginTop: 0 }}>
                            Upcoming Appointments
                        </div>
                        {confirmedAppointments.map((apt) => {
                            const isVideo = apt.mode.toLowerCase().includes('video') || apt.mode.toLowerCase().includes('audio')
                            return (
                                <Card
                                    key={apt.id}
                                    style={{
                                        padding: '14px',
                                        marginBottom: 10,
                                        borderLeft: '4px solid var(--accent-green)',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                                        <div>
                                            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', textTransform: 'uppercase' }}>
                                                {apt.icon} {apt.serviceTitle} • {apt.confirmationCode}
                                            </div>
                                            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-main)', marginTop: 2 }}>
                                                {apt.specialist}
                                            </div>
                                        </div>
                                        <span
                                            style={{
                                                fontSize: 10,
                                                fontWeight: 700,
                                                padding: '3px 8px',
                                                borderRadius: 6,
                                                background: '#eff6ff',
                                                color: 'var(--accent-blue)',
                                                border: '1px solid #bfdbfe',
                                            }}
                                        >
                                            {apt.mode}
                                        </span>
                                    </div>

                                    <div style={{ fontSize: 12, color: 'var(--text-main)', fontWeight: 600, marginBottom: 4 }}>
                                        🗓 {apt.dateLabel} at <strong style={{ color: 'var(--accent-blue)' }}>{apt.timeSlot}</strong>
                                    </div>
                                    {apt.specialistContact && (
                                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                                            📞 {apt.specialistContact}
                                        </div>
                                    )}
                                    {apt.address && (
                                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                                            📍 {apt.address}
                                        </div>
                                    )}
                                    {apt.notes && (
                                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: 6 }}>
                                            📝 {apt.notes}
                                        </div>
                                    )}

                                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                                        {isVideo && (
                                            <button
                                                type="button"
                                                onClick={() => setActiveCallApt(apt)}
                                                style={{
                                                    flex: 1,
                                                    padding: '8px 10px',
                                                    borderRadius: 8,
                                                    border: 'none',
                                                    background: 'linear-gradient(90deg, var(--accent-green), var(--accent-blue))',
                                                    color: '#fff',
                                                    fontSize: 11,
                                                    fontWeight: 800,
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                🎥 Join Session
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => openRescheduleModal(apt)}
                                            style={{
                                                flex: 1,
                                                padding: '8px 10px',
                                                borderRadius: 8,
                                                border: '1px solid #cbd5e1',
                                                background: '#f8fafc',
                                                color: 'var(--text-main)',
                                                fontSize: 11,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            📅 Reschedule
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleCancelAppointment(apt)}
                                            style={{
                                                padding: '8px 10px',
                                                borderRadius: 8,
                                                border: '1px solid #fecaca',
                                                background: '#fef2f2',
                                                color: '#dc2626',
                                                fontSize: 11,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </Card>
                            )
                        })}
                    </div>
                )}

                {/* ================================================================= */}
                {/* 2. EDITABLE EVENT BOOKING SLOTS (WITH LINKS & PHOTOS) */}
                {/* ================================================================= */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 10 }}>
                    <div className="section-title" style={{ margin: 0 }}>
                        🌟 Wellness Events &amp; Workshops
                    </div>
                    {canManageDirectory && (
                        <button
                            type="button"
                            onClick={openNewEventModal}
                            style={{
                                background: 'linear-gradient(90deg, var(--accent-yellow), var(--accent-gold))',
                                border: 'none',
                                color: '#fff',
                                borderRadius: 8,
                                padding: '5px 10px',
                                fontSize: 10,
                                fontWeight: 800,
                                cursor: 'pointer',
                            }}
                        >
                            + Add Event
                        </button>
                    )}
                </div>

                {isCoachMode && !canManageDirectory && (
                    <div
                        style={{
                            marginBottom: 12,
                            padding: '10px 12px',
                            borderRadius: 12,
                            background: '#fffbeb',
                            border: '1px solid #fde68a',
                            color: '#92400e',
                            fontSize: 11.5,
                            fontWeight: 600,
                        }}
                    >
                        🔒 Owner-Only Controls: Only <strong>{OWNER_EMAIL}</strong> can add/edit events, attach links, or onboard doctors, coaches, and specialists.
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
                    {events.map((evt) => (
                        <Card
                            key={evt.id}
                            style={{
                                padding: 0,
                                overflow: 'hidden',
                                marginBottom: 0,
                                border: evt.booked ? '1.5px solid var(--accent-green)' : '1px solid #fde68a',
                            }}
                        >
                            {/* Event Photo Banner */}
                            {evt.photoUrl ? (
                                <img
                                    src={evt.photoUrl}
                                    alt={evt.title}
                                    style={{ width: '100%', height: 135, objectFit: 'cover', display: 'block' }}
                                />
                            ) : (
                                <div
                                    style={{
                                        height: 76,
                                        background: 'linear-gradient(120deg, #059669 0%, #0284c7 60%, #f59e0b 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '0 16px',
                                        color: '#fff',
                                    }}
                                >
                                    <span style={{ fontSize: 24 }}>🏃🥗</span>
                                    <span style={{ fontSize: 10, fontWeight: 800, background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: 12 }}>
                                        {evt.dateLabel} • {evt.timeSlot}
                                    </span>
                                </div>
                            )}

                            <div style={{ padding: '14px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                    <div>
                                        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-yellow)', textTransform: 'uppercase' }}>
                                            {evt.dateLabel} • {evt.timeSlot} • {evt.locationOrMode}
                                        </div>
                                        <h3 style={{ margin: '3px 0 4px', fontSize: 15, color: 'var(--text-main)' }}>{evt.title}</h3>
                                    </div>
                                    {canManageDirectory && (
                                        <button
                                            type="button"
                                            onClick={() => setEditingEvent({ ...evt })}
                                            style={{
                                                background: '#fefce8',
                                                border: '1px solid #fde68a',
                                                color: '#b45309',
                                                borderRadius: 8,
                                                padding: '4px 8px',
                                                fontSize: 10,
                                                fontWeight: 800,
                                                cursor: 'pointer',
                                                flexShrink: 0,
                                            }}
                                        >
                                            ✏️ Edit
                                        </button>
                                    )}
                                </div>

                                <p style={{ margin: '0 0 10px', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                                    {evt.description}
                                </p>

                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const updated = toggleEventBooking(evt.id)
                                            setEvents(updated)
                                            const nowBooked = updated.find((x) => x.id === evt.id)?.booked
                                            setBannerMsg(nowBooked ? `✓ Spot reserved for "${evt.title}"!` : `Reservation cancelled for "${evt.title}".`)
                                            setTimeout(() => setBannerMsg(''), 4000)
                                        }}
                                        style={{
                                            flex: 1,
                                            padding: '8px 10px',
                                            borderRadius: 10,
                                            border: 'none',
                                            background: evt.booked ? '#ecfdf5' : 'linear-gradient(90deg, var(--accent-green), var(--accent-cyan))',
                                            color: evt.booked ? 'var(--accent-green)' : '#fff',
                                            outline: evt.booked ? '1.5px solid var(--accent-green)' : 'none',
                                            fontSize: 11,
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {evt.booked ? '✓ Spot Reserved (Tap to Cancel)' : 'Reserve Event Slot ✓'}
                                    </button>

                                    {evt.eventLink && evt.eventLink !== 'https://' && (
                                        <a
                                            href={evt.eventLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                padding: '8px 12px',
                                                borderRadius: 10,
                                                background: '#eff6ff',
                                                border: '1px solid #bfdbfe',
                                                color: 'var(--accent-blue)',
                                                fontSize: 11,
                                                fontWeight: 800,
                                                textDecoration: 'none',
                                            }}
                                        >
                                            Event Link ↗
                                        </a>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* ================================================================= */}
                {/* 3. SPECIALISTS & CONTACTS DIRECTORY (ALL CATEGORIES EDITABLE) */}
                {/* ================================================================= */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div className="section-title" style={{ margin: 0 }}>
                        Specialists &amp; Care Team
                    </div>
                    {canManageDirectory && (
                        <button
                            type="button"
                            onClick={openNewSpecialistModal}
                            style={{
                                background: 'linear-gradient(90deg, var(--accent-green), var(--accent-blue))',
                                border: 'none',
                                color: '#fff',
                                borderRadius: 8,
                                padding: '5px 10px',
                                fontSize: 10,
                                fontWeight: 800,
                                cursor: 'pointer',
                            }}
                        >
                            + Add Coach / Doctor
                        </button>
                    )}
                </div>

                {/* Category Filter Tabs */}
                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 10 }}>
                    {[
                        { id: 'all' as const, label: 'All Team' },
                        { id: 'coach' as const, label: '🏋️ Coaches' },
                        { id: 'physician' as const, label: '🩺 Doctors' },
                        { id: 'physio' as const, label: '🦴 Physio' },
                        { id: 'phlebotomy' as const, label: '🩸 Labs' },
                    ].map((tab) => {
                        const active = categoryFilter === tab.id
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setCategoryFilter(tab.id)}
                                style={{
                                    whiteSpace: 'nowrap',
                                    padding: '6px 11px',
                                    borderRadius: 16,
                                    border: active ? '1.5px solid var(--accent-blue)' : '1px solid #cbd5e1',
                                    background: active ? '#eff6ff' : '#fff',
                                    color: active ? 'var(--accent-blue)' : 'var(--text-muted)',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                }}
                            >
                                {tab.label}
                            </button>
                        )
                    })}
                </div>

                {filteredSpecialists.map((service) => {
                    const meta = CATEGORY_META[service.type]
                    return (
                        <Card key={service.id} style={{ marginBottom: 12, padding: '14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                                        <span
                                            style={{
                                                fontSize: 9,
                                                fontWeight: 800,
                                                padding: '2px 7px',
                                                borderRadius: 6,
                                                background: meta.badgeBg,
                                                color: meta.badgeColor,
                                                textTransform: 'uppercase',
                                            }}
                                        >
                                            {service.icon} {meta.label}
                                        </span>
                                        <span
                                            style={{
                                                fontSize: 9,
                                                fontWeight: 800,
                                                padding: '2px 7px',
                                                borderRadius: 6,
                                                background: '#fefce8',
                                                color: '#b45309',
                                            }}
                                        >
                                            {service.priceLabel} • {service.durationMin}m
                                        </span>
                                    </div>

                                    <h3 style={{ margin: '0 0 2px', fontSize: 15, color: 'var(--text-main)' }}>
                                        {service.specialist}
                                    </h3>
                                    <div style={{ fontSize: 11, color: 'var(--accent-blue)', fontWeight: 700, marginBottom: 4 }}>
                                        {service.title} • {service.credentials}
                                    </div>
                                    <p style={{ margin: '0 0 8px', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                                        {service.bio || service.description}
                                    </p>

                                    {/* Contact Details Box */}
                                    <div
                                        style={{
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: 10,
                                            padding: '8px 10px',
                                            fontSize: 11,
                                            color: 'var(--text-muted)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 3,
                                            marginBottom: 10,
                                        }}
                                    >
                                        {service.phone && (
                                            <div>
                                                📞 <a href={`tel:${service.phone}`} style={{ color: 'var(--text-main)', fontWeight: 700, textDecoration: 'none' }}>{service.phone}</a>
                                            </div>
                                        )}
                                        {service.email && (
                                            <div>
                                                ✉️ <a href={`mailto:${service.email}`} style={{ color: 'var(--accent-blue)', fontWeight: 600, textDecoration: 'none' }}>{service.email}</a>
                                            </div>
                                        )}
                                        {service.clinicLocation && <div>📍 {service.clinicLocation}</div>}
                                        {service.bookingLink && (
                                            <div>
                                                🔗{' '}
                                                <a
                                                    href={service.bookingLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={{ color: 'var(--accent-green)', fontWeight: 700, textDecoration: 'underline' }}
                                                >
                                                    Direct Booking / Onboarding Link
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {canManageDirectory && (
                                    <button
                                        type="button"
                                        onClick={() => openEditSpecialistModal(service)}
                                        style={{
                                            background: '#f8fafc',
                                            border: '1px solid #cbd5e1',
                                            color: 'var(--text-muted)',
                                            borderRadius: 8,
                                            padding: '5px 8px',
                                            fontSize: 10,
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            flexShrink: 0,
                                        }}
                                    >
                                        ✏️ Edit
                                    </button>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => openBookingModal(service)}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    borderRadius: 10,
                                    border: 'none',
                                    background: 'linear-gradient(90deg, var(--accent-green), var(--accent-cyan))',
                                    color: '#fff',
                                    fontSize: 12,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                }}
                            >
                                Book Appointment Slot →
                            </button>
                        </Card>
                    )
                })}

                <div className="section-title">Account &amp; Settings</div>

                <Card
                    className="card-hover"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                    onClick={onNavigatePlans}
                >
                    <div>
                        <h3 style={{ margin: 0, fontSize: 14 }}>Plans &amp; Subscriptions</h3>
                        <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                            Manage your membership tier &amp; billing.
                        </p>
                    </div>
                    <div style={{ fontSize: 22 }}>💳</div>
                </Card>

                <Card
                    className="card-hover"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                    onClick={onNavigateSupport}
                >
                    <div>
                        <h3 style={{ margin: 0, fontSize: 14 }}>Help &amp; Support</h3>
                        <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                            FAQs, tutorials, and customer service.
                        </p>
                    </div>
                    <div style={{ fontSize: 22 }}>❓</div>
                </Card>

                <Card
                    className="card-hover"
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        borderColor: '#fecaca',
                    }}
                    onClick={onRetakeOnboarding}
                >
                    <div>
                        <h3 style={{ margin: 0, fontSize: 14, color: '#dc2626' }}>
                            Reset &amp; Retake Onboarding
                        </h3>
                        <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                            Restart intake diagnostics, tracks &amp; coach kickoff.
                        </p>
                    </div>
                    <div style={{ fontSize: 22 }}>🔄</div>
                </Card>
            </div>

            {/* ================================================================= */}
            {/* MODAL 1: APPOINTMENT BOOKING / RESCHEDULE */}
            {/* ================================================================= */}
            {selectedService && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.55)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 60,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                    }}
                    onClick={closeBookingModal}
                >
                    <div
                        style={{
                            width: '100%',
                            maxWidth: 440,
                            background: '#ffffff',
                            borderTopLeftRadius: 22,
                            borderTopRightRadius: 22,
                            padding: '20px 18px 28px',
                            maxHeight: '88vh',
                            overflowY: 'auto',
                            color: 'var(--text-main)',
                            boxShadow: '0 -10px 30px rgba(15, 23, 42, 0.2)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <div>
                                <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', textTransform: 'uppercase' }}>
                                    {reschedulingApt ? 'Reschedule Appointment' : 'Schedule Session'}
                                </div>
                                <h2 style={{ margin: '2px 0 0', fontSize: 17 }}>
                                    {selectedService.icon} {selectedService.specialist}
                                </h2>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                    {selectedService.title} • {selectedService.durationMin} min
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeBookingModal}
                                style={{
                                    background: '#f1f5f9',
                                    border: 'none',
                                    color: 'var(--text-main)',
                                    width: 30,
                                    height: 30,
                                    borderRadius: '50%',
                                    cursor: 'pointer',
                                    fontWeight: 800,
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        {selectedService.prepNote && (
                            <div
                                style={{
                                    background: '#eff6ff',
                                    border: '1px solid #bfdbfe',
                                    borderRadius: 10,
                                    padding: '8px 10px',
                                    fontSize: 11,
                                    color: 'var(--accent-blue)',
                                    marginBottom: 14,
                                }}
                            >
                                💧 Prep Note: {selectedService.prepNote}
                            </div>
                        )}

                        <form onSubmit={handleConfirmBooking}>
                            {!reschedulingApt && (
                                <div style={{ marginBottom: 14 }}>
                                    <label className="input-label">Consultation Mode</label>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                        {selectedService.modes.map((m) => (
                                            <button
                                                key={m}
                                                type="button"
                                                onClick={() => setSelectedMode(m)}
                                                style={{
                                                    padding: '7px 11px',
                                                    borderRadius: 10,
                                                    border: selectedMode === m ? '1.5px solid var(--accent-blue)' : '1px solid #cbd5e1',
                                                    background: selectedMode === m ? '#eff6ff' : '#fff',
                                                    color: selectedMode === m ? 'var(--accent-blue)' : 'var(--text-muted)',
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                {m}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{ marginBottom: 14 }}>
                                <label className="input-label">Select Date</label>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
                                    {dates.map((d) => {
                                        const active = selectedDateIso === d.iso
                                        return (
                                            <button
                                                key={d.iso}
                                                type="button"
                                                onClick={() => setSelectedDateIso(d.iso)}
                                                style={{
                                                    padding: '8px 2px',
                                                    borderRadius: 10,
                                                    border: active ? '1.5px solid var(--accent-green)' : '1px solid #cbd5e1',
                                                    background: active ? 'var(--accent-green)' : '#f8fafc',
                                                    color: active ? '#fff' : 'var(--text-main)',
                                                    cursor: 'pointer',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                <div style={{ fontSize: 9, fontWeight: 700, opacity: active ? 0.95 : 0.7 }}>{d.shortDay}</div>
                                                <div style={{ fontSize: 13, fontWeight: 900 }}>{d.dayNum}</div>
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <label className="input-label">Select Time Slot</label>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                                    {DEFAULT_TIME_SLOTS.map((slot) => {
                                        const booked = isSlotBooked(
                                            appointments,
                                            selectedService.type,
                                            selectedDateIso,
                                            slot,
                                            reschedulingApt?.id
                                        )
                                        const active = selectedTimeSlot === slot && !booked
                                        return (
                                            <button
                                                key={slot}
                                                type="button"
                                                disabled={booked}
                                                onClick={() => setSelectedTimeSlot(slot)}
                                                style={{
                                                    padding: '9px 4px',
                                                    borderRadius: 8,
                                                    border: active ? '1.5px solid var(--accent-green)' : '1px solid #cbd5e1',
                                                    background: booked ? '#f1f5f9' : active ? '#ecfdf5' : '#fff',
                                                    color: booked ? '#94a3b8' : active ? 'var(--accent-green)' : 'var(--text-main)',
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    cursor: booked ? 'not-allowed' : 'pointer',
                                                    textDecoration: booked ? 'line-through' : 'none',
                                                }}
                                            >
                                                {slot}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {!reschedulingApt && selectedMode.toLowerCase().includes('home') && (
                                <div className="input-group">
                                    <label className="input-label">Home Visit Address *</label>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        placeholder="House/Flat No, Street, Landmark, PIN"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        required
                                    />
                                </div>
                            )}

                            {!reschedulingApt && (
                                <div className="input-group">
                                    <label className="input-label">Notes / Symptoms (Optional)</label>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        placeholder="e.g., Knee stiffness during squats, fasting lipid panel..."
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                    />
                                </div>
                            )}

                            {errorMsg && (
                                <div style={{ color: '#dc2626', fontSize: 11, fontWeight: 700, marginBottom: 10 }}>
                                    ⚠ {errorMsg}
                                </div>
                            )}

                            <Button type="submit">
                                {reschedulingApt ? 'Save New Date & Time ✓' : 'Confirm Booking ✓'}
                            </Button>
                        </form>
                    </div>
                </div>
            )}

            {/* ================================================================= */}
            {/* MODAL 2: ADD / EDIT EVENT (LINK + PHOTO + DETAILS) */}
            {/* ================================================================= */}
            {editingEvent && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.55)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 60,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                    }}
                    onClick={() => setEditingEvent(null)}
                >
                    <div
                        style={{
                            width: '100%',
                            maxWidth: 440,
                            background: '#ffffff',
                            borderTopLeftRadius: 22,
                            borderTopRightRadius: 22,
                            padding: '20px 18px 28px',
                            maxHeight: '88vh',
                            overflowY: 'auto',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <h2 style={{ margin: 0, fontSize: 17 }}>🌟 Edit Event Slot</h2>
                            <button
                                type="button"
                                onClick={() => setEditingEvent(null)}
                                style={{ background: '#f1f5f9', border: 'none', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontWeight: 800 }}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSaveEvent}>
                            <div className="input-group">
                                <label className="input-label">Event Title *</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={editingEvent.title}
                                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                                    placeholder="e.g., Sunday Metabolic Run & Nutrition Workshop"
                                    required
                                />
                            </div>

                            <div className="grid-2">
                                <div className="input-group">
                                    <label className="input-label">Date</label>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        value={editingEvent.dateLabel}
                                        onChange={(e) => setEditingEvent({ ...editingEvent, dateLabel: e.target.value })}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Time</label>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        value={editingEvent.timeSlot}
                                        onChange={(e) => setEditingEvent({ ...editingEvent, timeSlot: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Location / Mode</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={editingEvent.locationOrMode}
                                    onChange={(e) => setEditingEvent({ ...editingEvent, locationOrMode: e.target.value })}
                                    placeholder="Zoom Link, Park, or Studio Address"
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Event Registration / Join Link (URL)</label>
                                <input
                                    type="url"
                                    className="styled-input"
                                    value={editingEvent.eventLink}
                                    onChange={(e) => setEditingEvent({ ...editingEvent, eventLink: e.target.value })}
                                    placeholder="https://zoom.us/j/... or https://lu.ma/..."
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Event Photo (Upload or Paste URL)</label>
                                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                    <button
                                        type="button"
                                        onClick={() => eventPhotoInputRef.current?.click()}
                                        style={{
                                            padding: '10px 12px',
                                            borderRadius: 10,
                                            border: '1.5px solid var(--accent-blue)',
                                            background: '#eff6ff',
                                            color: 'var(--accent-blue)',
                                            fontSize: 11,
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        📷 Upload Photo
                                    </button>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        value={editingEvent.photoUrl.startsWith('data:') ? 'Uploaded Image Ready' : editingEvent.photoUrl}
                                        onChange={(e) => setEditingEvent({ ...editingEvent, photoUrl: e.target.value })}
                                        placeholder="Or paste image URL..."
                                    />
                                </div>
                                <input
                                    ref={eventPhotoInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleEventPhotoUpload}
                                    style={{ display: 'none' }}
                                />
                                {editingEvent.photoUrl && (
                                    <img
                                        src={editingEvent.photoUrl}
                                        alt="Event preview"
                                        style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 10, border: '1px solid #cbd5e1' }}
                                    />
                                )}
                            </div>

                            <div className="input-group">
                                <label className="input-label">Description</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={editingEvent.description}
                                    onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                                    placeholder="Brief overview of the event..."
                                />
                            </div>

                            <div style={{ display: 'flex', gap: 8 }}>
                                <Button type="submit" style={{ flex: 1 }}>
                                    Save Event ✓
                                </Button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEvents(deleteEvent(editingEvent.id))
                                        setEditingEvent(null)
                                    }}
                                    style={{
                                        marginTop: 10,
                                        padding: '0 14px',
                                        borderRadius: 14,
                                        border: '1px solid #fecaca',
                                        background: '#fef2f2',
                                        color: '#dc2626',
                                        fontWeight: 800,
                                        fontSize: 12,
                                        cursor: 'pointer',
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================================================================= */}
            {/* MODAL 3: ADD / EDIT SPECIALIST (COACH, DOCTOR, PHYSIO, LAB) */}
            {/* ================================================================= */}
            {editingSpecialist && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.55)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 60,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                    }}
                    onClick={() => setEditingSpecialist(null)}
                >
                    <div
                        style={{
                            width: '100%',
                            maxWidth: 440,
                            background: '#ffffff',
                            borderTopLeftRadius: 22,
                            borderTopRightRadius: 22,
                            padding: '20px 18px 28px',
                            maxHeight: '88vh',
                            overflowY: 'auto',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <h2 style={{ margin: 0, fontSize: 17 }}>🩺 Add / Edit Care Specialist</h2>
                            <button
                                type="button"
                                onClick={() => setEditingSpecialist(null)}
                                style={{ background: '#f1f5f9', border: 'none', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontWeight: 800 }}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSaveSpecialist}>
                            <div className="grid-2">
                                <div className="input-group">
                                    <label className="input-label">Category *</label>
                                    <select
                                        className="styled-select"
                                        value={editingSpecialist.type}
                                        onChange={(e) => {
                                            const t = e.target.value as ServiceType
                                            setEditingSpecialist({ ...editingSpecialist, type: t, icon: CATEGORY_META[t].icon })
                                        }}
                                    >
                                        <option value="coach">🏋️ Coach</option>
                                        <option value="physician">🩺 Doctor / MD</option>
                                        <option value="physio">🦴 Physiotherapist</option>
                                        <option value="phlebotomy">🩸 Phlebotomist / Lab</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Duration (Min)</label>
                                    <input
                                        type="number"
                                        className="styled-input"
                                        value={editingSpecialist.durationMin}
                                        onChange={(e) => setEditingSpecialist({ ...editingSpecialist, durationMin: Number(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Full Name *</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={editingSpecialist.specialist}
                                    onChange={(e) => setEditingSpecialist({ ...editingSpecialist, specialist: e.target.value })}
                                    placeholder="e.g., Coach Arjun Mehta / Dr. Vikram Rao"
                                    required
                                />
                            </div>

                            <div className="grid-2">
                                <div className="input-group">
                                    <label className="input-label">Role Title</label>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        value={editingSpecialist.title}
                                        onChange={(e) => setEditingSpecialist({ ...editingSpecialist, title: e.target.value })}
                                        placeholder="Sports Nutritionist"
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Credentials</label>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        value={editingSpecialist.credentials}
                                        onChange={(e) => setEditingSpecialist({ ...editingSpecialist, credentials: e.target.value })}
                                        placeholder="MSc / MD / DPT"
                                    />
                                </div>
                            </div>

                            <div className="grid-2">
                                <div className="input-group">
                                    <label className="input-label">Phone Contact *</label>
                                    <input
                                        type="tel"
                                        className="styled-input"
                                        value={editingSpecialist.phone}
                                        onChange={(e) => setEditingSpecialist({ ...editingSpecialist, phone: e.target.value })}
                                        placeholder="+91 98765 43210"
                                        required
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Email Contact *</label>
                                    <input
                                        type="email"
                                        className="styled-input"
                                        value={editingSpecialist.email}
                                        onChange={(e) => setEditingSpecialist({ ...editingSpecialist, email: e.target.value })}
                                        placeholder="name@nutrebirth.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Clinic / Studio / Location</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={editingSpecialist.clinicLocation}
                                    onChange={(e) => setEditingSpecialist({ ...editingSpecialist, clinicLocation: e.target.value })}
                                    placeholder="Clinic address or Telehealth"
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Booking / Meeting Link (Zoom, Meet, Calendly)</label>
                                <input
                                    type="url"
                                    className="styled-input"
                                    value={editingSpecialist.bookingLink || ''}
                                    onChange={(e) => setEditingSpecialist({ ...editingSpecialist, bookingLink: e.target.value })}
                                    placeholder="https://meet.google.com/... or https://calendly.com/..."
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Modes (comma-separated)</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={modesInput}
                                    onChange={(e) => setModesInput(e.target.value)}
                                    placeholder="HD Video Call, Clinic Visit, Home Visit"
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Bio &amp; Specialty Details</label>
                                <input
                                    type="text"
                                    className="styled-input"
                                    value={editingSpecialist.bio || ''}
                                    onChange={(e) => setEditingSpecialist({ ...editingSpecialist, bio: e.target.value })}
                                    placeholder="Key focus areas, languages, availability..."
                                />
                            </div>

                            <div style={{ display: 'flex', gap: 8 }}>
                                <Button type="submit" style={{ flex: 1 }}>
                                    Save Specialist ✓
                                </Button>
                                {specialists.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSpecialists(deleteSpecialist(editingSpecialist.id))
                                            setEditingSpecialist(null)
                                        }}
                                        style={{
                                            marginTop: 10,
                                            padding: '0 14px',
                                            borderRadius: 14,
                                            border: '1px solid #fecaca',
                                            background: '#fef2f2',
                                            color: '#dc2626',
                                            fontWeight: 800,
                                            fontSize: 12,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
