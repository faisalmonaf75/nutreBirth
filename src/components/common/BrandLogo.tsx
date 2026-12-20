import React from 'react'

interface BrandLogoProps {
    size?: number
    className?: string
}

export default function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
    const isHero = size >= 60
    const isMed = size >= 44 && size < 60
    const mainFontSize = isHero ? 40 : isMed ? 26 : 21

    if (isHero) {
        return (
            <div
                className={className}
                aria-label="3Ms — Mind. Muscle. Movement."
                style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#113222',
                    border: '1.5px solid #c69e4e',
                    borderRadius: 20,
                    padding: '18px 28px 16px',
                    boxShadow: '0 10px 28px rgba(17, 50, 34, 0.22)',
                    userSelect: 'none',
                }}
            >
                <span
                    style={{
                        fontFamily: "'Playfair Display', Georgia, serif",
                        fontSize: mainFontSize,
                        fontWeight: 700,
                        letterSpacing: '0.02em',
                        lineHeight: 1,
                        color: '#d4af63',
                    }}
                >
                    3Ms
                </span>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        margin: '8px 0 6px',
                        width: '100%',
                    }}
                >
                    <span style={{ flex: 1, height: 1, background: 'rgba(212, 175, 99, 0.45)' }} />
                    <span style={{ width: 6, height: 6, background: '#d4af63', transform: 'rotate(45deg)' }} />
                    <span style={{ flex: 1, height: 1, background: 'rgba(212, 175, 99, 0.45)' }} />
                </div>
                <span
                    style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: '0.22em',
                        color: '#e5c985',
                        textTransform: 'uppercase',
                    }}
                >
                    MIND • MUSCLE • MOVEMENT
                </span>
                <span
                    style={{
                        fontFamily: "'Playfair Display', Georgia, serif",
                        fontStyle: 'italic',
                        fontSize: 11,
                        color: '#c7b88d',
                        marginTop: 4,
                    }}
                >
                    Back to Mankind Existence
                </span>
            </div>
        )
    }

    return (
        <span
            className={className}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                userSelect: 'none',
            }}
            aria-label="3Ms — Mind. Muscle. Movement."
        >
            <span
                style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: mainFontSize,
                    fontWeight: 700,
                    lineHeight: 1,
                    padding: '5px 10px',
                    borderRadius: 10,
                    background: '#113222',
                    color: '#d4af63',
                    border: '1px solid #c69e4e',
                }}
            >
                3Ms
            </span>
            {isMed && (
                <span
                    style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: '0.14em',
                        color: '#113222',
                        textTransform: 'uppercase',
                    }}
                >
                    Mind • Muscle • Movement
                </span>
            )}
        </span>
    )
}
