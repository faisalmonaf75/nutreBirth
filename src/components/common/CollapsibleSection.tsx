import React from 'react'

interface CollapsibleSectionProps {
    title: string
    icon?: string
    summary?: string
    isOpen: boolean
    onToggle: () => void
    children: React.ReactNode
}

export default function CollapsibleSection({
    title,
    icon,
    summary,
    isOpen,
    onToggle,
    children,
}: CollapsibleSectionProps) {
    return (
        <div
            style={{
                background: '#ffffff',
                border: isOpen ? '1.5px solid #c69e4e' : '1px solid #dfd8c8',
                borderRadius: 16,
                marginBottom: 12,
                overflow: 'hidden',
                boxShadow: '0 3px 12px rgba(17, 50, 34, 0.05)',
                transition: 'border-color 0.2s ease',
            }}
        >
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={onToggle}
                style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '13px 15px',
                    background: isOpen ? '#f5f2e9' : '#ffffff',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
                    {icon && <span style={{ fontSize: 16, flexShrink: 0 }}>{icon}</span>}
                    <div style={{ minWidth: 0 }}>
                        <div
                            style={{
                                fontSize: 12.5,
                                fontWeight: 800,
                                color: '#113222',
                                letterSpacing: '0.02em',
                            }}
                        >
                            {title}
                        </div>
                        {summary && !isOpen && (
                            <div
                                style={{
                                    fontSize: 11,
                                    color: '#466052',
                                    fontWeight: 600,
                                    marginTop: 2,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                }}
                            >
                                {summary}
                            </div>
                        )}
                    </div>
                </div>

                <span
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: isOpen ? '#113222' : '#f5f2e9',
                        color: isOpen ? '#d4af63' : '#113222',
                        fontSize: 12,
                        fontWeight: 800,
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                    }}
                >
                    ▾
                </span>
            </button>

            {isOpen && (
                <div style={{ padding: '12px 14px 14px', borderTop: '1px solid #dfd8c8' }}>
                    {children}
                </div>
            )}
        </div>
    )
}
