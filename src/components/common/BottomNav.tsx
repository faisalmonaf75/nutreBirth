import React from 'react'

export type TabId = 'hub' | 'biometrics' | 'logistics' | 'booking' | 'chat'

interface BottomNavProps {
    activeTab: TabId
    onTabChange: (tab: TabId) => void
    visible?: boolean
}

function TabIcon({ id, active }: { id: TabId; active: boolean }) {
    const strokeWidth = active ? 2.2 : 1.8

    switch (id) {
        case 'hub':
            // Precision Dashboard Grid Icon
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="9" rx="2" />
                    <rect x="14" y="3" width="7" height="5" rx="2" />
                    <rect x="14" y="12" width="7" height="9" rx="2" />
                    <rect x="3" y="16" width="7" height="5" rx="2" />
                </svg>
            )
        case 'biometrics':
            // Clinical Biometric ECG Pulse Icon
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 8-4-16-3 8H2" />
                </svg>
            )
        case 'logistics':
            // Refined Culinary / Nutrition Utensils & Leaf Icon for Diet
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                    <path d="M7 2v20" />
                    <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                </svg>
            )
        case 'booking':
            // Elegant Appointment Calendar Check Icon
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="3" />
                    <path d="M16 2v4" />
                    <path d="M8 2v4" />
                    <path d="M3 10h18" />
                    <path d="m9 16 2 2 4-4" />
                </svg>
            )
        case 'chat':
            // Refined Coach & AI Consultation Bubble Icon
            return (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
            )
    }
}

const TABS: Array<{ id: TabId; label: string }> = [
    { id: 'hub', label: 'Hub' },
    { id: 'biometrics', label: 'Bio' },
    { id: 'logistics', label: 'Diet' },
    { id: 'booking', label: 'Booking' },
    { id: 'chat', label: 'Chat' },
]

export default function BottomNav({ activeTab, onTabChange, visible = true }: BottomNavProps) {
    return (
        <nav className={`bottom-nav ${visible ? '' : 'hidden'}`} aria-label="Bottom Navigation">
            {TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                    <button
                        key={tab.id}
                        type="button"
                        className={`nav-item ${isActive ? 'active' : ''}`}
                        onClick={() => onTabChange(tab.id)}
                        aria-label={tab.label}
                    >
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 22 }}>
                            <TabIcon id={tab.id} active={isActive} />
                        </span>
                        <span>{tab.label}</span>
                    </button>
                )
            })}
        </nav>
    )
}
