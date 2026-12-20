import React, { useState } from 'react'
import BrandLogo from '../../components/common/BrandLogo'
import TestimonialsSection from '../../components/website/TestimonialsSection'
import { getAllTracks } from '../../services/protocolEngine'

interface LandingWebsiteViewProps {
    onStartOnboarding: () => void
    onGoToApp?: () => void
    initialSection?: 'top' | 'testimonials'
}

const FEATURES = [
    {
        icon: '🧬',
        title: 'Mifflin-St Jeor Clinical Nutrition',
        desc: 'Automatically calculates BMR, activity-adjusted TDEE (up to 1.7x+ for active clients), and condition-filtered meals for Diabetes, PCOS, Maternal, and Athletic goals.',
    },
    {
        icon: '🏋️',
        title: '7-Day Rotating Exercise Engine',
        desc: 'Different daily workout splits matched to your questionnaire conditions and joint limitations, complete with direct YouTube form demonstrations.',
    },
    {
        icon: '⌚',
        title: 'Wearable & Biometric Sync',
        desc: 'Connect Apple Watch, Fitbit, or Garmin to stream steps, heart rate, recovery, and calories burned directly into your dashboard.',
    },
    {
        icon: '📸',
        title: 'Meal Pic & Text Logging in Chat',
        desc: 'Snap a meal photo or type what and how much you ate in Coach Chat to log macros automatically.',
    },
    {
        icon: '🩺',
        title: 'Doctors, Physios & Events Booking',
        desc: 'Book coaches, physicians, and physiotherapists, plus register for editable live workshops and wellness events.',
    },
    {
        icon: '📊',
        title: 'Live Coach-Client Sync Portal',
        desc: 'Every questionnaire answer, selected protocol, and coach choice syncs immediately to the Coach Portal for real-time guidance.',
    },
    {
        icon: '⚙️',
        title: 'Durable Render Workflows (researchAgent)',
        desc: 'Background orchestration using checkpointed ctx.step, durable ctx.sleep, and isolated ctx.invoke tasks for reliable AI research & async pipelines.',
    },
]

const ONBOARDING_STEPS = [
    {
        step: '01',
        title: 'Sign In or Create Account',
        desc: 'Choose Client or Coach mode, sign in with email/phone or Google OAuth, and enter your workspace.',
    },
    {
        step: '02',
        title: '19-Question Clinical Intake',
        desc: 'Share age, height, weight, goals, medical conditions, allergies, activity level, sleep, hydration, and joint notes.',
    },
    {
        step: '03',
        title: 'Recommended Protocol Match',
        desc: 'Immediately see one AI-matched Recommended Protocol tailored to your intake (even if you feel unsure), or pick any of the 5 tracks.',
    },
    {
        step: '04',
        title: 'Medical & Coach Kickoff',
        desc: 'Optional medical clearance for clinical/maternal tracks, then pick your specialist coach and book your kickoff call.',
    },
    {
        step: '05',
        title: 'Your Daily Hub & Weekly Check-Ins',
        desc: 'Access your automated meal plan, 7-day rotating workouts with YouTube demos, wearable metrics, chat, and booking.',
    },
]

export default function LandingWebsiteView({
    onStartOnboarding,
    onGoToApp,
    initialSection = 'top',
}: LandingWebsiteViewProps) {
    const tracks = getAllTracks()
    const [activePreviewStep, setActivePreviewStep] = useState(0)

    const scrollTo = (id: string) => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
    }

    React.useEffect(() => {
        if (initialSection === 'testimonials') {
            setTimeout(() => scrollTo('website-testimonials'), 120)
        }
    }, [initialSection])

    return (
        <div
            style={{
                minHeight: '100vh',
                background: '#f5f2e9',
                color: '#113222',
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
            }}
        >
            {/* Top Sticky Navigation */}
            <header
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 50,
                    background: 'rgba(245, 242, 233, 0.95)',
                    backdropFilter: 'blur(8px)',
                    borderBottom: '1px solid #d7d0c1',
                }}
            >
                <div
                    style={{
                        maxWidth: 1120,
                        margin: '0 auto',
                        padding: '12px 20px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                    }}
                >
                    <BrandLogo size={48} />

                    <nav style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
                        <button type="button" onClick={() => scrollTo('website-features')} style={navLinkStyle}>
                            Features
                        </button>
                        <button type="button" onClick={() => scrollTo('website-onboarding')} style={navLinkStyle}>
                            Onboarding
                        </button>
                        <button type="button" onClick={() => scrollTo('website-protocols')} style={navLinkStyle}>
                            Protocols
                        </button>
                        <button type="button" onClick={() => scrollTo('website-testimonials')} style={navLinkStyle}>
                            Testimonials
                        </button>
                    </nav>

                    <div style={{ display: 'flex', gap: 8 }}>
                        {onGoToApp && (
                            <button
                                type="button"
                                onClick={onGoToApp}
                                style={{
                                    padding: '9px 14px',
                                    borderRadius: 10,
                                    border: '1px solid #113222',
                                    background: '#ffffff',
                                    color: '#113222',
                                    fontWeight: 700,
                                    fontSize: 13,
                                    cursor: 'pointer',
                                }}
                            >
                                Open App
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onStartOnboarding}
                            style={{
                                padding: '9px 16px',
                                borderRadius: 10,
                                border: '1px solid #c69e4e',
                                background: '#113222',
                                color: '#d4af63',
                                fontWeight: 700,
                                fontSize: 13,
                                cursor: 'pointer',
                            }}
                        >
                            Sign In / Start →
                        </button>
                    </div>
                </div>
            </header>

            <main style={{ maxWidth: 1120, margin: '0 auto', padding: '28px 20px 64px' }}>
                {/* Hero Section */}
                <section
                    style={{
                        background: '#113222',
                        border: '1.5px solid #c69e4e',
                        borderRadius: 24,
                        padding: '38px 30px',
                        marginBottom: 36,
                        color: '#f5f2e9',
                        boxShadow: '0 14px 40px rgba(17, 50, 34, 0.18)',
                    }}
                >
                    <span
                        style={{
                            display: 'inline-block',
                            fontSize: 11,
                            fontWeight: 800,
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            padding: '5px 12px',
                            borderRadius: 999,
                            background: 'rgba(212, 175, 99, 0.16)',
                            border: '1px solid rgba(212, 175, 99, 0.45)',
                            color: '#e5c985',
                            marginBottom: 14,
                        }}
                    >
                        3Ms • Mind • Muscle • Movement — Back to Mankind Existence
                    </span>
                    <h1
                        style={{
                            margin: '0 0 12px',
                            fontFamily: "'Playfair Display', Georgia, serif",
                            fontSize: 'clamp(28px, 4vw, 44px)',
                            lineHeight: 1.15,
                            color: '#d4af63',
                            fontWeight: 700,
                        }}
                    >
                        Science-Backed Nutrition &amp; 7-Day Movement Protocols Built Around Your Intake
                    </h1>
                    <p style={{ margin: '0 0 22px', fontSize: 15.5, lineHeight: 1.6, color: '#e5e0d4', maxWidth: 760 }}>
                        From prenatal care and diabetes reversal to athletic performance and rehab — 3Ms
                        turns your 19-question clinical assessment into automated macros, daily video-guided
                        workouts, wearable telemetry, and live coach support.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
                        <button
                            type="button"
                            onClick={onStartOnboarding}
                            style={{
                                padding: '13px 22px',
                                borderRadius: 12,
                                border: 'none',
                                background: '#d4af63',
                                color: '#113222',
                                fontWeight: 800,
                                fontSize: 14.5,
                                cursor: 'pointer',
                            }}
                        >
                            Start Free Assessment →
                        </button>
                        <button
                            type="button"
                            onClick={() => scrollTo('website-testimonials')}
                            style={{
                                padding: '13px 20px',
                                borderRadius: 12,
                                border: '1.5px solid #c69e4e',
                                background: 'transparent',
                                color: '#e5c985',
                                fontWeight: 700,
                                fontSize: 14.5,
                                cursor: 'pointer',
                            }}
                        >
                            See Videos &amp; Client Proof ↓
                        </button>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                            gap: 12,
                        }}
                    >
                        {[
                            { val: '5 Tracks', label: 'Specialized Protocols' },
                            { val: '100+ Demos', label: 'YouTube Form Guides' },
                            { val: '19 Points', label: 'Clinical Intake Engine' },
                            { val: '24/7 Sync', label: 'Wearable & Coach Hub' },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                style={{
                                    padding: '13px 15px',
                                    borderRadius: 12,
                                    background: 'rgba(255, 255, 255, 0.06)',
                                    border: '1px solid rgba(212, 175, 99, 0.32)',
                                }}
                            >
                                <div style={{ fontSize: 18, fontWeight: 800, color: '#d4af63' }}>{stat.val}</div>
                                <div style={{ fontSize: 12, color: '#e5e0d4', fontWeight: 600 }}>{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Features Section */}
                <section id="website-features" style={{ marginBottom: 40 }}>
                    <span style={sectionEyebrow}>Ecosystem Features</span>
                    <h2 style={sectionHeading}>Everything Included in 3Ms</h2>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: 14,
                        }}
                    >
                        {FEATURES.map((f) => (
                            <div
                                key={f.title}
                                style={{
                                    background: '#ffffff',
                                    border: '1px solid #dfd8c8',
                                    borderRadius: 16,
                                    padding: 20,
                                    boxShadow: '0 4px 16px rgba(17, 50, 34, 0.04)',
                                }}
                            >
                                <div style={{ fontSize: 26, marginBottom: 8 }}>{f.icon}</div>
                                <h3 style={{ margin: '0 0 6px', fontSize: 16, color: '#113222' }}>{f.title}</h3>
                                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: '#466052' }}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Onboarding Walkthrough Section */}
                <section
                    id="website-onboarding"
                    style={{
                        background: '#ffffff',
                        border: '1px solid #dfd8c8',
                        borderRadius: 20,
                        padding: 24,
                        marginBottom: 40,
                        boxShadow: '0 4px 18px rgba(17, 50, 34, 0.04)',
                    }}
                >
                    <span style={sectionEyebrow}>Guided Onboarding</span>
                    <h2 style={sectionHeading}>How Your Onboarding Works (Step by Step)</h2>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                            gap: 12,
                            marginBottom: 18,
                        }}
                    >
                        {ONBOARDING_STEPS.map((item, idx) => {
                            const active = activePreviewStep === idx
                            return (
                                <button
                                    key={item.step}
                                    type="button"
                                    onClick={() => setActivePreviewStep(idx)}
                                    style={{
                                        textAlign: 'left',
                                        padding: 14,
                                        borderRadius: 14,
                                        border: active ? '2px solid #c69e4e' : '1px solid #dfd8c8',
                                        background: active ? '#f5f2e9' : '#faf8f2',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <div style={{ fontSize: 11, fontWeight: 800, color: '#9a7426', marginBottom: 4 }}>
                                        STEP {item.step}
                                    </div>
                                    <div style={{ fontSize: 14, fontWeight: 700, color: '#113222', marginBottom: 4 }}>
                                        {item.title}
                                    </div>
                                    <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#466052' }}>{item.desc}</div>
                                </button>
                            )
                        })}
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                            padding: '12px 16px',
                            borderRadius: 12,
                            background: '#f5f2e9',
                            border: '1px solid #c69e4e',
                        }}
                    >
                        <span style={{ fontSize: 13, color: '#113222', fontWeight: 600 }}>
                            Active Preview: <strong>Step {ONBOARDING_STEPS[activePreviewStep].step}</strong> —{' '}
                            {ONBOARDING_STEPS[activePreviewStep].title}
                        </span>
                        <button
                            type="button"
                            onClick={onStartOnboarding}
                            style={{
                                padding: '8px 14px',
                                borderRadius: 10,
                                border: '1px solid #c69e4e',
                                background: '#113222',
                                color: '#d4af63',
                                fontWeight: 700,
                                fontSize: 12.5,
                                cursor: 'pointer',
                            }}
                        >
                            Try Onboarding Now →
                        </button>
                    </div>
                </section>

                {/* 5 Protocols Section */}
                <section id="website-protocols" style={{ marginBottom: 44 }}>
                    <span style={sectionEyebrow}>5 Clinical &amp; Performance Tracks</span>
                    <h2 style={sectionHeading}>Protocols Tailored to Every Need</h2>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                            gap: 12,
                        }}
                    >
                        {tracks.map((t) => (
                            <div
                                key={t.id}
                                style={{
                                    background: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 14,
                                    padding: 16,
                                }}
                            >
                                <div style={{ fontSize: 24, marginBottom: 8 }}>{t.icon}</div>
                                <div style={{ fontWeight: 700, fontSize: 14.5, color: '#064e3b', marginBottom: 4 }}>
                                    {t.title}
                                </div>
                                <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.45 }}>{t.subtitle}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Multimedia Testimonials Section */}
                <section
                    id="website-testimonials"
                    style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 22,
                        padding: 24,
                        marginBottom: 36,
                    }}
                >
                    <TestimonialsSection />
                </section>

                {/* Bottom CTA */}
                <section
                    style={{
                        borderRadius: 20,
                        padding: '28px 24px',
                        background: '#113222',
                        border: '1.5px solid #c69e4e',
                        color: '#f5f2e9',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                    }}
                >
                    <div>
                        <h2 style={{ margin: '0 0 6px', fontSize: 24, fontFamily: "'Playfair Display', Georgia, serif", color: '#d4af63' }}>
                            Ready for Your Personalized 3Ms Protocol?
                        </h2>
                        <p style={{ margin: 0, fontSize: 13.5, color: '#e5e0d4' }}>
                            Complete the 2-minute intake and get your custom Mind, Muscle &amp; Movement roadmap.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onStartOnboarding}
                        style={{
                            padding: '12px 20px',
                            borderRadius: 12,
                            border: 'none',
                            background: '#d4af63',
                            color: '#113222',
                            fontWeight: 800,
                            fontSize: 14,
                            cursor: 'pointer',
                        }}
                    >
                        Launch Onboarding →
                    </button>
                </section>
            </main>
        </div>
    )
}

const navLinkStyle: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    color: '#334155',
    fontWeight: 600,
    fontSize: 13.5,
    cursor: 'pointer',
    padding: '4px 6px',
}

const sectionEyebrow: React.CSSProperties = {
    display: 'block',
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    color: '#b38a3b',
    marginBottom: 4,
}

const sectionHeading: React.CSSProperties = {
    margin: '0 0 16px',
    fontSize: 24,
    fontFamily: "'Playfair Display', Georgia, serif",
    color: '#113222',
}
