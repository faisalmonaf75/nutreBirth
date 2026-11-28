import React from 'react'
import logoSrc from '../../assets/nutrebirth-mother-baby-logo.jpg'

interface BrandLogoProps {
    size?: number
    className?: string
}

export default function BrandLogo({ size = 64, className = '' }: BrandLogoProps) {
    return (
        <div
            className={className}
            style={{
                width: size,
                height: size,
                borderRadius: Math.round(size * 0.28),
                overflow: 'hidden',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f4faf7',
                border: '2px solid #f59e0b',
                boxShadow: '0 8px 22px rgba(5, 150, 105, 0.22)',
                flexShrink: 0,
            }}
        >
            <img
                src={logoSrc}
                alt="NutReBirth — Strong Mother & Strong Baby: Generational Strength, Nutrition & Rebirth"
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                }}
            />
        </div>
    )
}
