import React, { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import Button from '../../components/common/Button'
import { StyledInput } from '../../components/common/StyledInput'
import BrandLogo from '../../components/common/BrandLogo'
import { loginWithGoogle } from '../../api/auth'
import { useAuth } from '../../auth/AuthContext'

export interface LoginUserData {
    name?: string
    email?: string
    phone: string
    isNewUser?: boolean
    role?: 'client' | 'coach'
}

interface LoginViewProps {
    onLogin: (userData: LoginUserData) => void
    onGoogleLogin?: () => void
    onOpenWebsite?: () => void
}

export default function LoginView({ onLogin, onGoogleLogin, onOpenWebsite }: LoginViewProps) {
    const [role, setRole] = useState<'client' | 'coach'>('client')
    const [mode, setMode] = useState<'signin' | 'signup'>('signin')
    
    // Sign In state
    const [loginIdentifier, setLoginIdentifier] = useState('faisalmonaf75@gmail.com')
    const [loginPassword, setLoginPassword] = useState('••••••••••••')
    const [showPassword, setShowPassword] = useState(false)
    const [rememberMe, setRememberMe] = useState(true)

    // Sign Up state
    const [fullName, setFullName] = useState('faisalmonaf75')
    const [signupEmail, setSignupEmail] = useState('faisalmonaf75@gmail.com')
    const [signupPhone, setSignupPhone] = useState('')
    const [signupPassword, setSignupPassword] = useState('')
    const [agreedTerms, setAgreedTerms] = useState(true)

    const handleSignInSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (loginIdentifier.trim()) {
            const isEmail = loginIdentifier.includes('@')
            onLogin({
                name: isEmail ? loginIdentifier.split('@')[0].replace('.', ' ') : 'Client',
                email: isEmail ? loginIdentifier : undefined,
                phone: !isEmail ? loginIdentifier : '+91 98765 43210',
                isNewUser: false,
                role,
            })
        }
    }

    const handleSignUpSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (signupEmail.trim() || signupPhone.trim()) {
            onLogin({
                name: fullName.trim() || 'faisalmonaf75',
                email: signupEmail.trim() || undefined,
                phone: signupPhone.trim() || '+91 98765 43210',
                isNewUser: true,
                role,
            })
        }
    }

    const { refreshUser } = useAuth()
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

    const handleQuickDemo = (demoRole: 'client' | 'coach' = role) => {
        onLogin({
            name: demoRole === 'coach' ? 'Coach Arjun Mehta' : 'faisalmonaf75',
            email: demoRole === 'coach' ? 'arjun.coach@nutrebirth.com' : 'faisalmonaf75@gmail.com',
            phone: '+91 98765 43210',
            isNewUser: false,
            role: demoRole,
        })
    }

    const handleGoogleSuccess = async (credentialResponse: any) => {
        try {
            const idToken = credentialResponse?.credential
            if (!idToken) {
                throw new Error('Missing Google credential')
            }
            const data = await loginWithGoogle(idToken)
            await refreshUser()
            onLogin({
                name: data?.user?.name || 'Client',
                email: data?.user?.email,
                phone: '+91 98765 43210',
                isNewUser: false,
                role,
            })
        } catch {
            alert('Google sign-in failed. Please try again.')
        }
    }

    return (
        <div
            className="view-container no-nav"
            style={{
                minHeight: '100vh',
                background: '#e6f4f1',
            }}
        >
            <div
                className="content"
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    minHeight: '100%',
                    paddingTop: 32,
                    paddingBottom: 40,
                    maxWidth: 440,
                    margin: '0 auto',
                }}
            >
                {/* Brand Header (Typographic Wordmark: Golden Capitals + Green Lowercase) */}
                {onOpenWebsite && (
                    <div style={{ marginBottom: 12 }}>
                        <button
                            type="button"
                            onClick={onOpenWebsite}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #cbd5e1',
                                borderRadius: 999,
                                padding: '6px 12px',
                                fontSize: 12,
                                fontWeight: 700,
                                color: '#065f46',
                                cursor: 'pointer',
                            }}
                        >
                            ← Website &amp; Testimonials
                        </button>
                    </div>
                )}
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div style={{ marginBottom: 8 }}>
                        <BrandLogo size={78} />
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4, fontWeight: 700 }}>
                        Precision Nutrition &amp; Exercise Ecosystem
                    </p>
                </div>

                {/* Role Selector: Client End vs Coach End */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 8,
                        marginBottom: 12,
                    }}
                >
                    <button
                        type="button"
                        onClick={() => setRole('client')}
                        style={{
                            padding: '10px 8px',
                            borderRadius: 12,
                            border: role === 'client' ? '2px solid var(--accent-green)' : '1px solid #cbd5e1',
                            background: role === 'client' ? '#ecfdf5' : '#ffffff',
                            color: role === 'client' ? 'var(--accent-green)' : 'var(--text-muted)',
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                        }}
                    >
                        👤 Client Portal
                    </button>
                    <button
                        type="button"
                        onClick={() => setRole('coach')}
                        style={{
                            padding: '10px 8px',
                            borderRadius: 12,
                            border: role === 'coach' ? '2px solid var(--accent-blue)' : '1px solid #cbd5e1',
                            background: role === 'coach' ? '#eff6ff' : '#ffffff',
                            color: role === 'coach' ? 'var(--accent-blue)' : 'var(--text-muted)',
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                        }}
                    >
                        🩺 Coach / Admin End
                    </button>
                </div>

                {/* Mode Selector Tabs */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        background: '#ffffff',
                        padding: 4,
                        borderRadius: 12,
                        border: '1.5px solid #cbd5e1',
                        marginBottom: 20,
                    }}
                >
                    <button
                        type="button"
                        onClick={() => setMode('signin')}
                        style={{
                            padding: '10px 0',
                            borderRadius: 9,
                            border: 'none',
                            fontSize: 13,
                            fontWeight: 800,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            background: mode === 'signin' ? 'linear-gradient(90deg, var(--accent-green), var(--accent-cyan))' : 'transparent',
                            color: mode === 'signin' ? '#ffffff' : 'var(--text-muted)',
                            boxShadow: mode === 'signin' ? '0 3px 10px rgba(5, 150, 105, 0.25)' : 'none',
                        }}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('signup')}
                        style={{
                            padding: '10px 0',
                            borderRadius: 9,
                            border: 'none',
                            fontSize: 13,
                            fontWeight: 800,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            background: mode === 'signup' ? 'linear-gradient(90deg, var(--accent-green), var(--accent-cyan))' : 'transparent',
                            color: mode === 'signup' ? '#ffffff' : 'var(--text-muted)',
                            boxShadow: mode === 'signup' ? '0 3px 10px rgba(5, 150, 105, 0.25)' : 'none',
                        }}
                    >
                        Create Account
                    </button>
                </div>

                {/* Form Card */}
                <div
                    style={{
                        background: '#ffffff',
                        border: '1.5px solid #d1fae5',
                        borderRadius: 20,
                        padding: '24px 20px',
                        boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)',
                    }}
                >
                    {mode === 'signin' ? (
                        <form onSubmit={handleSignInSubmit}>
                            <StyledInput
                                label="Email or Mobile Number"
                                type="text"
                                value={loginIdentifier}
                                onChange={(e) => setLoginIdentifier(e.target.value)}
                                placeholder="name@domain.com or +91 98765 43210"
                                required
                            />

                            <div style={{ position: 'relative' }}>
                                <StyledInput
                                    label="Password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={loginPassword}
                                    onChange={(e) => setLoginPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: 12,
                                        bottom: 12,
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--text-muted)',
                                        fontSize: 12,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>

                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: 20,
                                    fontSize: 12,
                                }}
                            >
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        style={{ accentColor: 'var(--accent-cyan)' }}
                                    />
                                    Remember me
                                </label>
                                <a
                                    href="#forgot"
                                    onClick={(e) => { e.preventDefault(); alert('Password reset link sent to registered email.'); }}
                                    style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: 600 }}
                                >
                                    Forgot password?
                                </a>
                            </div>

                            <Button type="submit" style={{ width: '100%', fontSize: 14, fontWeight: 800 }}>
                                Sign In →
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleSignUpSubmit}>
                            <StyledInput
                                label="Full Legal Name"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="e.g. Dr. Sarah Mitchell"
                                required
                            />

                            <StyledInput
                                label="Email Address"
                                type="email"
                                value={signupEmail}
                                onChange={(e) => setSignupEmail(e.target.value)}
                                placeholder="sarah.m@example.com"
                                required
                            />

                            <StyledInput
                                label="Mobile Number"
                                type="tel"
                                value={signupPhone}
                                onChange={(e) => setSignupPhone(e.target.value)}
                                placeholder="+91 98765 43210"
                                required
                            />

                            <StyledInput
                                label="Create Secure Password"
                                type="password"
                                value={signupPassword}
                                onChange={(e) => setSignupPassword(e.target.value)}
                                placeholder="Min. 8 characters with numbers"
                                required
                            />

                            <div style={{ marginBottom: 20, fontSize: 11, color: 'var(--text-muted)' }}>
                                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={agreedTerms}
                                        onChange={(e) => setAgreedTerms(e.target.checked)}
                                        style={{ accentColor: 'var(--accent-cyan)', marginTop: 2 }}
                                        required
                                    />
                                    <span>
                                        I agree to NutReBirth's <strong style={{ color: 'var(--text-main)' }}>Terms of Service</strong> and clinical data encryption policies.
                                    </span>
                                </label>
                            </div>

                            <Button type="submit" style={{ width: '100%', fontSize: 14, fontWeight: 800 }}>
                                Create Account & Start Assessment →
                            </Button>
                        </form>
                    )}

                    {/* Social & Google Login */}
                    <div style={{ margin: '22px 0 16px', textAlign: 'center' }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                margin: '0 0 16px',
                            }}
                        >
                            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
                            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.5px' }}>
                                OR CONTINUE WITH
                            </span>
                            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {googleClientId ? (
                                <div style={{ display: 'flex', justifyContent: 'center' }}>
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() => alert('Google sign-in failed')}
                                    />
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={onGoogleLogin || (() => handleQuickDemo(role))}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 10,
                                        width: '100%',
                                        padding: '11px 16px',
                                        borderRadius: 12,
                                        background: '#f8fafc',
                                        border: '1.5px solid #cbd5e1',
                                        color: 'var(--text-main)',
                                        fontSize: 13,
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                <svg width="18" height="18" viewBox="0 0 24 24">
                                    <path
                                        fill="#4285F4"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                    />
                                </svg>
                                Continue with Google
                            </button>
                            )}

                            <button
                                type="button"
                                onClick={() => handleQuickDemo('client')}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 8,
                                    width: '100%',
                                    padding: '11px 16px',
                                    borderRadius: 12,
                                    background: 'linear-gradient(90deg, #fefce8, #ecfdf5)',
                                    border: '1.5px solid var(--accent-gold)',
                                    color: '#b45309',
                                    fontSize: 13,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                }}
                            >
                                ⚡ Instant Demo as Client
                            </button>

                            <button
                                type="button"
                                onClick={() => handleQuickDemo('coach')}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 8,
                                    width: '100%',
                                    padding: '11px 16px',
                                    borderRadius: 12,
                                    background: 'linear-gradient(90deg, #eff6ff, #ecfdf5)',
                                    border: '1.5px solid var(--accent-blue)',
                                    color: 'var(--accent-blue)',
                                    fontSize: 13,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                }}
                            >
                                🩺 Open Coach / Admin Portal
                            </button>
                        </div>
                    </div>
                </div>

                {/* Trust & Security Footnote */}
                <div style={{ marginTop: 24, textAlign: 'center' }}>
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '6px 12px',
                            borderRadius: 20,
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            fontSize: 11,
                            color: 'var(--text-muted)',
                        }}
                    >
                        <span>🔒</span>
                        <span>HIPAA Compliant • 256-Bit Clinical Core Security</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
