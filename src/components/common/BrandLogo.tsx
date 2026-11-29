import React from 'react'

interface BrandLogoProps {
    size?: number
    className?: string
}

export default function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
    const fontSize = size >= 60 ? 34 : size >= 44 ? 22 : 17

    return (
        <span
            className={className}
            style={{
                fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
                fontSize,
                fontWeight: 900,
                letterSpacing: '-0.6px',
                lineHeight: 1,
                display: 'inline-flex',
                alignItems: 'baseline',
                userSelect: 'none',
            }}
            aria-label="NutReBirth"
        >
            <span style={{ color: '#d97706' }}>N</span>
            <span style={{ color: '#059669' }}>ut</span>
            <span style={{ color: '#d97706' }}>R</span>
            <span style={{ color: '#059669' }}>e</span>
            <span style={{ color: '#d97706' }}>B</span>
            <span style={{ color: '#059669' }}>irth</span>
        </span>
    )
}
