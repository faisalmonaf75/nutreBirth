import React, { useState, useRef, useEffect, useMemo } from 'react'
import { generateAutomatedNutritionPlan } from '../../services/clinicalPlanEngine'
import { getEffectiveClientTargets } from '../../services/coachPortalService'
import { parseMealText, analyzeMealPhoto, type ParsedMealResult } from '../../services/chatMealParser'
import { db } from '../../db'
import type { IntakeDiagnostics } from '../../types'

interface Message {
    id: string
    sender: 'coach' | 'user' | 'ai'
    text: string
    timestamp: string
    imageUrl?: string
    parsedMeal?: ParsedMealResult
}

interface CoachChatViewProps {
    intake?: IntakeDiagnostics
}

const todayKey = () => `nutrebirth_chat_log_${new Date().toISOString().slice(0, 10)}`

export default function CoachChatView({ intake }: CoachChatViewProps) {
    const plan = useMemo(() => {
        return generateAutomatedNutritionPlan({
            fullName: intake?.fullName || 'faisalmonaf75',
            age: intake?.age || 29,
            sex: (intake?.sex as 'Male' | 'Female') || 'Male',
            weightKg: intake?.weightKg || 76,
            heightCm: intake?.heightCm || 178,
            activityLevel: intake?.activityLevel || 'Moderately Active (Moderate exercise 3-5 days/week)',
            dietaryPreference: (intake?.dietaryPreference as any) || 'omnivore',
            primaryGoal: intake?.primaryGoal || 'lose_fat',
            primaryNutritionGoal: intake?.primaryNutritionGoal,
            healthConditions: intake?.healthConditions || [],
            medicalConditionsText: intake?.medicalConditionsText,
            allergies: intake?.allergies || [],
            exerciseDaysPerWeek: intake?.exerciseDaysPerWeek,
            exerciseTypes: intake?.exerciseTypes,
        })
    }, [intake])

    const effectiveTargets = getEffectiveClientTargets('client_local', plan.clientSummary.macroTargets)
    const targets = {
        calories: effectiveTargets.calories,
        proteinG: effectiveTargets.proteinG,
        carbsG: effectiveTargets.carbsG,
        fatG: effectiveTargets.fatG,
    }
    const coachName = intake?.assignedCoachName || 'Coach Arjun Mehta'
    const coachInitials = coachName
        .replace(/^Coach\s+/i, '')
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()

    const [messages, setMessages] = useState<Message[]>(() => {
        try {
            const saved = localStorage.getItem(todayKey())
            if (saved) {
                return JSON.parse(saved)
            }
        } catch {
            // ignore storage errors
        }
        return [
            {
                id: '1',
                sender: 'coach',
                text: `Good morning ${plan.clientSummary.fullName || ''}! Your daily target is ${targets.calories.toLocaleString()} kcal (P: ${targets.proteinG}g, C: ${targets.carbsG}g, F: ${targets.fatG}g). Send a meal photo 📷 or type what & how much you ate to auto-log your macros.`,
                timestamp: 'Today, 8:00 AM',
            },
        ]
    })

    const [input, setInput] = useState('')
    const [pendingImage, setPendingImage] = useState<{ url: string; fileName: string } | null>(null)
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const chatEndRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        try {
            localStorage.setItem(todayKey(), JSON.stringify(messages))
        } catch {
            // ignore quota errors
        }
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Compute total consumed macros from all logged AI meal messages today
    const consumedToday = useMemo(() => {
        return messages.reduce(
            (acc, msg) => {
                if (msg.sender === 'ai' && msg.parsedMeal && msg.parsedMeal.items.length > 0) {
                    acc.calories += msg.parsedMeal.totalCalories
                    acc.protein += msg.parsedMeal.totalProtein
                    acc.carbs += msg.parsedMeal.totalCarbs
                    acc.fat += msg.parsedMeal.totalFat
                    acc.fiber += msg.parsedMeal.totalFiber
                }
                return acc
            },
            { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
        )
    }, [messages])

    const remainingCalories = Math.max(0, targets.calories - consumedToday.calories)
    const remainingProtein = Math.max(0, Math.round(targets.proteinG - consumedToday.protein))
    const calPct = Math.min(100, Math.round((consumedToday.calories / Math.max(1, targets.calories)) * 100))

    const persistMealToDb = (result: ParsedMealResult, sourceText: string) => {
        if (result.items.length === 0) return
        db.meals
            .put({
                id: `chat_${Date.now()}`,
                date: new Date().toISOString().slice(0, 10),
                name: sourceText || 'Chat Logged Meal',
                items: result.items.map((i) => ({
                    foodId: i.food.id,
                    qty: i.grams,
                    unit: 'g',
                })),
            })
            .catch(() => {})
    }

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setPendingImage({ url: reader.result, fileName: file.name })
            }
        }
        reader.readAsDataURL(file)
        e.target.value = ''
    }

    const handleSend = (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!input.trim() && !pendingImage) return

        const text = input.trim()
        const imagePayload = pendingImage
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

        const userMsg: Message = {
            id: Date.now().toString(),
            sender: 'user',
            text: text || `📷 Meal Photo: ${imagePayload?.fileName || 'Uploaded Plate'}`,
            timestamp: nowStr,
            imageUrl: imagePayload?.url,
        }

        setMessages((prev) => [...prev, userMsg])
        setInput('')
        setPendingImage(null)
        setIsAnalyzing(true)

        setTimeout(() => {
            const parsed = imagePayload
                ? analyzeMealPhoto(imagePayload.fileName, text, intake)
                : parseMealText(text, intake)

            persistMealToDb(parsed, text || imagePayload?.fileName || 'Meal Photo')

            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: parsed.summaryText,
                timestamp: nowStr,
                parsedMeal: parsed,
            }
            setMessages((prev) => [...prev, aiMsg])
            setIsAnalyzing(false)
        }, 450)
    }

    const handleQuickSample = (sampleText: string, fileName?: string) => {
        if (fileName) {
            // Simulate a meal photo upload + caption
            const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            const userMsg: Message = {
                id: Date.now().toString(),
                sender: 'user',
                text: `📷 ${sampleText}`,
                timestamp: nowStr,
            }
            setMessages((prev) => [...prev, userMsg])
            setIsAnalyzing(true)
            setTimeout(() => {
                const parsed = analyzeMealPhoto(fileName, sampleText, intake)
                persistMealToDb(parsed, sampleText)
                setMessages((prev) => [
                    ...prev,
                    {
                        id: (Date.now() + 1).toString(),
                        sender: 'ai',
                        text: parsed.summaryText,
                        timestamp: nowStr,
                        parsedMeal: parsed,
                    },
                ])
                setIsAnalyzing(false)
            }, 350)
        } else {
            setInput(sampleText)
        }
    }

    const handleVoiceClick = () => {
        const sampleFoods = [
            '160g chicken breast, 120g brown rice and 10g olive oil',
            '3 whole eggs, 2 roti and 150g curd',
            '60g rolled oats, 200g greek yogurt and 80g blueberries',
        ]
        const randomFood = sampleFoods[Math.floor(Math.random() * sampleFoods.length)]
        setInput(randomFood)
    }

    return (
        <div
            className="view-container"
            style={{
                paddingBottom: 78,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}
        >
            <header className="header">
                <div className="header-left">
                    <div
                        style={{
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            background: '#eff6ff',
                            border: '1.5px solid var(--accent-blue)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 800,
                            color: 'var(--accent-blue)',
                        }}
                    >
                        {coachInitials}
                    </div>
                    <div>
                        <h1 style={{ fontSize: 16 }}>{coachName}</h1>
                        <span style={{ fontSize: 10, color: 'var(--accent-green)', fontWeight: 700 }}>
                            ● Connected • 56-Food Clinical Parser
                        </span>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        localStorage.removeItem(todayKey())
                        setMessages([
                            {
                                id: Date.now().toString(),
                                sender: 'coach',
                                text: `Daily log reset! Target: ${targets.calories.toLocaleString()} kcal (P: ${targets.proteinG}g). Send a meal photo 📷 or type what you ate.`,
                                timestamp: 'Just now',
                            },
                        ])
                    }}
                    style={{
                        background: '#e2e8f0',
                        border: '1px solid #cbd5e1',
                        color: 'var(--text-muted)',
                        fontSize: 10,
                        fontWeight: 700,
                        borderRadius: 8,
                        padding: '5px 8px',
                        cursor: 'pointer',
                    }}
                >
                    ↺ Reset Day
                </button>
            </header>

            <div className="content" style={{ flex: 1, overflowY: 'auto', paddingBottom: 12 }}>
                {/* Live Daily Macro Budget Tracker */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(0, 255, 136, 0.06))',
                        border: '1px solid rgba(0, 212, 255, 0.3)',
                        borderRadius: 14,
                        padding: '12px 14px',
                        marginBottom: 14,
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                            📊 Logged Today vs. Target
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-main)' }}>
                            {consumedToday.calories.toLocaleString()} / {targets.calories.toLocaleString()} kcal ({calPct}%)
                        </span>
                    </div>

                    <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden', marginBottom: 8 }}>
                        <div
                            style={{
                                height: '100%',
                                width: `${calPct}%`,
                                background: calPct > 100 ? 'var(--accent-pink)' : 'linear-gradient(90deg, var(--accent-cyan), var(--accent-green))',
                                transition: 'width 0.3s ease',
                            }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, fontSize: 10, textAlign: 'center' }}>
                        <div style={{ background: '#f8fafc', padding: '5px 4px', borderRadius: 8 }}>
                            <div style={{ color: 'var(--accent-green)', fontWeight: 800 }}>
                                {Math.round(consumedToday.protein)}/{targets.proteinG}g
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 9 }}>Protein</div>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '5px 4px', borderRadius: 8 }}>
                            <div style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                                {Math.round(consumedToday.carbs)}/{targets.carbsG}g
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 9 }}>Carbs</div>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '5px 4px', borderRadius: 8 }}>
                            <div style={{ color: 'var(--accent-yellow)', fontWeight: 800 }}>
                                {Math.round(consumedToday.fat)}/{targets.fatG}g
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 9 }}>Fat</div>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '5px 4px', borderRadius: 8 }}>
                            <div style={{ color: 'var(--text-main)', fontWeight: 800 }}>
                                {remainingCalories}
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 9 }}>Left kcal</div>
                        </div>
                    </div>
                </div>

                {/* Quick Sample Meal Logger Chips */}
                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 10 }}>
                    {[
                        { label: '📸 Chicken & Rice Plate', text: '160g chicken breast, 130g brown rice, 10g olive oil', file: 'chicken_lunch.jpg' },
                        { label: '📸 Eggs & Oats', text: '3 whole eggs, 60g rolled oats, 80g blueberries', file: 'breakfast.jpg' },
                        { label: '✍️ 100g Paneer + 2 Roti', text: '100g paneer, 2 roti, 150g lentils' },
                    ].map((sample) => (
                        <button
                            key={sample.label}
                            type="button"
                            onClick={() => handleQuickSample(sample.text, sample.file)}
                            style={{
                                whiteSpace: 'nowrap',
                                background: '#f8fafc',
                                border: '1px solid #cbd5e1',
                                color: 'var(--text-main)',
                                borderRadius: 16,
                                padding: '5px 10px',
                                fontSize: 10,
                                fontWeight: 700,
                                cursor: 'pointer',
                                flexShrink: 0,
                            }}
                        >
                            {sample.label}
                        </button>
                    ))}
                </div>

                {messages.map((msg) => {
                    if (msg.sender === 'user') {
                        return (
                            <div key={msg.id} className="chat-bubble chat-user">
                                {msg.imageUrl && (
                                    <img
                                        src={msg.imageUrl}
                                        alt="Uploaded meal"
                                        style={{
                                            width: '100%',
                                            maxHeight: 180,
                                            objectFit: 'cover',
                                            borderRadius: 10,
                                            marginBottom: 8,
                                            border: '1px solid rgba(255,255,255,0.15)',
                                        }}
                                    />
                                )}
                                <div>{msg.text}</div>
                                <div style={{ fontSize: 9, opacity: 0.65, marginTop: 4, textAlign: 'right' }}>{msg.timestamp}</div>
                            </div>
                        )
                    }

                    if (msg.sender === 'ai') {
                        const pm = msg.parsedMeal
                        return (
                            <div
                                key={msg.id}
                                className="chat-bubble chat-ai"
                                style={{ borderColor: pm?.clinicalWarnings.length ? 'var(--accent-pink)' : 'var(--accent-cyan)' }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        fontSize: 10,
                                        color: 'var(--accent-cyan)',
                                        fontWeight: 800,
                                        marginBottom: 6,
                                        letterSpacing: '0.5px',
                                    }}
                                >
                                    <span>🤖 CLINICAL MACRO ANALYSIS</span>
                                    {pm && pm.items.length > 0 && (
                                        <span style={{ color: pm.isProtocolCompliant ? 'var(--accent-green)' : 'var(--accent-pink)' }}>
                                            {pm.isProtocolCompliant ? '✓ Compliant' : '⚠ Caution'}
                                        </span>
                                    )}
                                </div>

                                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-main)', marginBottom: 6 }}>{msg.text}</div>

                                {pm && pm.items.length > 0 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                                        {pm.items.map((item, idx) => (
                                            <div
                                                key={idx}
                                                style={{
                                                    background: '#f8fafc',
                                                    borderRadius: 8,
                                                    padding: '6px 8px',
                                                    fontSize: 11,
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                }}
                                            >
                                                <span>
                                                    <strong>{item.food.name}</strong> ({item.grams}g)
                                                </span>
                                                <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>
                                                    {item.calories} kcal • P:{item.protein}g
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {pm && pm.clinicalWarnings.length > 0 && (
                                    <div
                                        style={{
                                            background: '#fef2f2',
                                            border: '1px solid #fecaca',
                                            borderRadius: 8,
                                            padding: '6px 8px',
                                            fontSize: 10,
                                            color: '#b91c1c',
                                            marginBottom: 6,
                                        }}
                                    >
                                        {pm.clinicalWarnings.map((w, i) => (
                                            <div key={i}>• {w}</div>
                                        ))}
                                    </div>
                                )}

                                {pm && pm.items.length > 0 && (
                                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                                        Remaining today: <strong style={{ color: 'var(--text-main)' }}>{remainingCalories} kcal</strong> •{' '}
                                        <strong style={{ color: 'var(--accent-green)' }}>{remainingProtein}g Protein</strong>
                                    </div>
                                )}
                            </div>
                        )
                    }

                    return (
                        <div key={msg.id} className="chat-bubble chat-ai">
                            {msg.text}
                        </div>
                    )
                })}

                {isAnalyzing && (
                    <div className="chat-bubble chat-ai" style={{ opacity: 0.75, fontSize: 11 }}>
                        🔬 Analyzing food quantities &amp; clinical compatibility...
                    </div>
                )}

                <div ref={chatEndRef} />
            </div>

            {/* Pending Image Preview Strip (Pinned cleanly above input bar) */}
            {pendingImage && (
                <div
                    style={{
                        background: '#f0fdf4',
                        borderTop: '1.5px solid var(--accent-green)',
                        padding: '8px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexShrink: 0,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <img
                            src={pendingImage.url}
                            alt="Preview"
                            style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--accent-green)' }}
                        />
                        <div>
                            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-main)' }}>Meal Photo Attached</div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Type portion details or tap Send ➤</div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setPendingImage(null)}
                        style={{ background: '#fee2e2', border: 'none', borderRadius: '50%', width: 24, height: 24, color: '#dc2626', fontSize: 12, cursor: 'pointer', fontWeight: 800 }}
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* Hidden File Input for Meal Photos */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
            />

            {/* Input Bar (Always visible right above Bottom Nav) */}
            <form onSubmit={handleSend} className="chat-input-area">
                <button
                    type="button"
                    className="mic-btn"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload or capture meal photo"
                    aria-label="Upload meal photo"
                >
                    📷
                </button>
                <input
                    type="text"
                    className="styled-input"
                    style={{ margin: 0, padding: '10px 12px', flex: 1, fontSize: 13 }}
                    placeholder="Type meal & qty or upload 📷..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button
                    type="button"
                    className="mic-btn"
                    onClick={handleVoiceClick}
                    title="Tap for voice input sample"
                >
                    🎙️
                </button>
                <button
                    type="submit"
                    className="mic-btn"
                    style={{
                        background: 'linear-gradient(135deg, var(--accent-green), var(--accent-blue))',
                        color: '#ffffff',
                        border: 'none',
                        fontWeight: 900,
                        fontSize: 14,
                    }}
                    title="Send & analyze meal"
                >
                    ➤
                </button>
            </form>
        </div>
    )
}
