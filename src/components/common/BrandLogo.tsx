import React from 'react'

interface BrandLogoProps {
    size?: number
    className?: string
}

export default function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
    const fontSize = size >= 60 ? 32 : size >= 44 ? 22 : 17

    return (
        <span
            className={className}
            style={{
                fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
                fontSize,
                fontWeight: 700,
                letterSpacing: '-0.4px',
                lineHeight: 1,
                display: 'inline-flex',
                alignItems: 'baseline',
                userSelect: 'none',
            }}
            aria-label="NutReBirth"
        >
            <span style={{ color: '#8f6f3c' }}>N</span>
            <span style={{ color: '#1e3a34' }}>ut</span>
            <span style={{ color: '#8f6f3c' }}>R</span>
            <span style={{ color: '#1e3a34' }}>e</span>
            <span style={{ color: '#8f6f3c' }}>B</span>
            <span style={{ color: '#1e3a34' }}>irth</span>
        </span>
    )
}
