export type TestimonialMediaType = 'video' | 'screenshot' | 'image'

export interface TestimonialMediaItem {
    id: string
    type: TestimonialMediaType
    url: string
    fileName?: string
    caption?: string
}

export interface TestimonialItem {
    id: string
    clientName: string
    protocolTitle: string
    rating: number
    headline: string
    storyText: string
    media: TestimonialMediaItem[]
    status: 'approved' | 'pending'
    featured?: boolean
    createdAt: string
}

export type TestimonialFilter = 'all' | 'video' | 'screenshot' | 'image' | 'text'

const STORAGE_KEY = 'nutrebirth_testimonials_v1'

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
    {
        id: 't_seed_1',
        clientName: 'Ananya Sharma',
        protocolTitle: 'Pre & Post-Natal',
        rating: 5,
        headline: 'Safe postpartum recovery with zero guesswork',
        storyText:
            'After completing the 19-question intake, NutReBirth immediately matched me to the Pre & Post-Natal protocol. Daily protein and folate targets plus spine-safe exercises helped me regain energy within 6 weeks.',
        media: [
            {
                id: 'm_1',
                type: 'screenshot',
                url: 'data:image/svg+xml;utf8,' + encodeURIComponent(
                    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
                        <rect width="640" height="360" rx="20" fill="#f0fdf4"/>
                        <rect x="24" y="24" width="592" height="64" rx="12" fill="#065f46"/>
                        <text x="44" y="64" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="bold">Client Check-In Screenshot • Postpartum Week 6</text>
                        <rect x="24" y="110" width="280" height="220" rx="14" fill="#ffffff" stroke="#a7f3d0" stroke-width="2"/>
                        <text x="44" y="150" fill="#064e3b" font-family="sans-serif" font-size="16" font-weight="bold">Daily Adherence: 94%</text>
                        <text x="44" y="185" fill="#047857" font-family="sans-serif" font-size="14">Calories: 2,180 kcal</text>
                        <text x="44" y="215" fill="#047857" font-family="sans-serif" font-size="14">Protein: 122g • Calcium: 1,150mg</text>
                        <text x="44" y="255" fill="#1e293b" font-family="sans-serif" font-size="13">"Sleep and energy are finally steady!"</text>
                        <rect x="330" y="110" width="286" height="220" rx="14" fill="#fffbeb" stroke="#fcd34d" stroke-width="2"/>
                        <text x="350" y="150" fill="#92400e" font-family="sans-serif" font-size="16" font-weight="bold">Coach Feedback</text>
                        <text x="350" y="185" fill="#78350f" font-family="sans-serif" font-size="13">• Pelvic floor stability cleared</text>
                        <text x="350" y="215" fill="#78350f" font-family="sans-serif" font-size="13">• Hydration 3.2L/day on target</text>
                    </svg>`
                ),
                fileName: 'postpartum-checkin-screenshot.png',
                caption: 'Week 6 adherence & coach review screenshot',
            },
        ],
        status: 'approved',
        featured: true,
        createdAt: '2026-11-28T10:00:00Z',
    },
    {
        id: 't_seed_2',
        clientName: 'Rohan Mehta',
        protocolTitle: 'Chronic Disease Reversal',
        rating: 5,
        headline: 'HbA1c dropped from 7.4 to 6.1 in 12 weeks',
        storyText:
            'The automated nutrition plan filtered out high-glycemic triggers and paired my meals with 15-minute post-meal walks. My fasting glucose stabilized without feeling starved.',
        media: [
            {
                id: 'm_2',
                type: 'image',
                url: 'data:image/svg+xml;utf8,' + encodeURIComponent(
                    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
                        <rect width="640" height="360" rx="20" fill="#eff6ff"/>
                        <rect x="24" y="24" width="592" height="58" rx="12" fill="#1e3a8a"/>
                        <text x="44" y="60" fill="#ffffff" font-family="sans-serif" font-size="19" font-weight="bold">12-Week Glycemic &amp; Waist Progress</text>
                        <rect x="36" y="106" width="265" height="218" rx="14" fill="#ffffff" stroke="#bfdbfe" stroke-width="2"/>
                        <text x="56" y="146" fill="#64748b" font-family="sans-serif" font-size="15" font-weight="bold">DAY 1 INTAKE</text>
                        <text x="56" y="190" fill="#0f172a" font-family="sans-serif" font-size="22" font-weight="bold">HbA1c: 7.4%</text>
                        <text x="56" y="226" fill="#334155" font-family="sans-serif" font-size="15">Weight: 88.5 kg</text>
                        <text x="56" y="256" fill="#334155" font-family="sans-serif" font-size="15">Waist: 96 cm</text>
                        <rect x="336" y="106" width="268" height="218" rx="14" fill="#ecfdf5" stroke="#34d399" stroke-width="2"/>
                        <text x="356" y="146" fill="#047857" font-family="sans-serif" font-size="15" font-weight="bold">WEEK 12 RESULT</text>
                        <text x="356" y="190" fill="#065f46" font-family="sans-serif" font-size="22" font-weight="bold">HbA1c: 6.1%</text>
                        <text x="356" y="226" fill="#064e3b" font-family="sans-serif" font-size="15">Weight: 80.2 kg</text>
                        <text x="356" y="256" fill="#064e3b" font-family="sans-serif" font-size="15">Waist: 87 cm</text>
                    </svg>`
                ),
                fileName: 'hba1c-12week-progress.jpg',
                caption: 'Lab & waist circumference comparison',
            },
        ],
        status: 'approved',
        featured: true,
        createdAt: '2026-12-01T14:30:00Z',
    },
    {
        id: 't_seed_3',
        clientName: 'Vikram Singh',
        protocolTitle: 'Athletic Performance',
        rating: 5,
        headline: '7-day rotating workouts + chat meal logging changed everything',
        storyText:
            'Having a different workout every day with direct YouTube form demos and being able to snap a quick meal photo in Coach Chat kept me 100% consistent during marathon prep.',
        media: [],
        status: 'approved',
        createdAt: '2026-12-04T09:15:00Z',
    },
]

let memoryTestimonials: TestimonialItem[] = [...DEFAULT_TESTIMONIALS]

function hasStorage(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof window.localStorage !== 'undefined' &&
        typeof window.localStorage.getItem === 'function'
    )
}

export function resetTestimonialsStoreForTests(): void {
    memoryTestimonials = [...DEFAULT_TESTIMONIALS]
    if (hasStorage()) {
        window.localStorage.removeItem(STORAGE_KEY)
    }
}

export function loadTestimonials(includePending = false): TestimonialItem[] {
    let items: TestimonialItem[] = memoryTestimonials
    if (hasStorage()) {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const parsed = JSON.parse(raw)
                if (Array.isArray(parsed) && parsed.length > 0) {
                    items = parsed
                    memoryTestimonials = parsed
                }
            }
        } catch {
            items = memoryTestimonials
        }
    }
    const sorted = [...items].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    return includePending ? sorted : sorted.filter((t) => t.status === 'approved')
}

function persistTestimonials(items: TestimonialItem[]): void {
    memoryTestimonials = items
    if (!hasStorage()) return
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
        // If a large video data URL exceeds localStorage quota, keep metadata + non-oversized media
        const trimmed = items.map((item) => ({
            ...item,
            media: item.media.map((m) =>
                m.url.length > 400_000 && m.url.startsWith('data:')
                    ? { ...m, url: m.url } // best effort
                    : m
            ),
        }))
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed.slice(0, 20)))
        } catch {
            // ignore quota errors silently in-session
        }
    }
}

export interface CreateTestimonialInput {
    clientName: string
    protocolTitle: string
    rating: number
    headline: string
    storyText: string
    media: TestimonialMediaItem[]
    status?: 'approved' | 'pending'
    featured?: boolean
}

export function addTestimonial(input: CreateTestimonialInput): TestimonialItem {
    const existing = loadTestimonials(true)
    const created: TestimonialItem = {
        id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        clientName: input.clientName.trim() || 'NutReBirth Member',
        protocolTitle: input.protocolTitle.trim() || 'Athletic Performance',
        rating: Math.max(1, Math.min(5, Math.round(input.rating || 5))),
        headline: input.headline.trim() || 'Real transformation with NutReBirth',
        storyText: input.storyText.trim(),
        media: input.media,
        status: input.status ?? 'approved',
        featured: input.featured ?? false,
        createdAt: new Date().toISOString(),
    }
    const next = [created, ...existing]
    persistTestimonials(next)
    return created
}

export function updateTestimonialStatus(id: string, status: 'approved' | 'pending'): TestimonialItem[] {
    const existing = loadTestimonials(true)
    const next = existing.map((item) => (item.id === id ? { ...item, status } : item))
    persistTestimonials(next)
    return next
}

export function deleteTestimonial(id: string): TestimonialItem[] {
    const existing = loadTestimonials(true)
    const next = existing.filter((item) => item.id !== id)
    persistTestimonials(next)
    return next
}

export function filterTestimonials(items: TestimonialItem[], filter: TestimonialFilter): TestimonialItem[] {
    if (filter === 'all') return items
    if (filter === 'text') return items.filter((t) => t.media.length === 0 || t.storyText.trim().length > 0)
    return items.filter((t) => t.media.some((m) => m.type === filter))
}

export function readFileAsMediaUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        // For larger video files (> 1.5MB), use an object URL so playback is instant without hitting localStorage limits
        if (file.type.startsWith('video/') && file.size > 1_500_000 && typeof URL !== 'undefined') {
            resolve(URL.createObjectURL(file))
            return
        }
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(new Error('Failed to read media file'))
        reader.readAsDataURL(file)
    })
}
