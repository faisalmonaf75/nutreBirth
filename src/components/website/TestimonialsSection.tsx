import React, { useState, useRef } from 'react'
import {
    loadTestimonials,
    addTestimonial,
    updateTestimonialStatus,
    deleteTestimonial,
    filterTestimonials,
    readFileAsMediaUrl,
    type TestimonialItem,
    type TestimonialMediaItem,
    type TestimonialMediaType,
    type TestimonialFilter,
} from '../../services/testimonialService'

interface TestimonialsSectionProps {
    moderatorMode?: boolean
    defaultClientName?: string
}

const PROTOCOL_OPTIONS = [
    'Pre & Post-Natal',
    'Chronic Disease Reversal',
    'Athletic Performance',
    'Injury Prevention & Rehab',
    'Combat Sport Specific',
]

export default function TestimonialsSection({
    moderatorMode = false,
    defaultClientName = '',
}: TestimonialsSectionProps) {
    const [items, setItems] = useState<TestimonialItem[]>(() => loadTestimonials(moderatorMode))
    const [filter, setFilter] = useState<TestimonialFilter>('all')
    const [showUploadForm, setShowUploadForm] = useState(false)
    const [lightboxItem, setLightboxItem] = useState<TestimonialMediaItem | null>(null)

    // Upload form state
    const [clientName, setClientName] = useState(defaultClientName)
    const [protocolTitle, setProtocolTitle] = useState(PROTOCOL_OPTIONS[2])
    const [rating, setRating] = useState(5)
    const [headline, setHeadline] = useState('')
    const [storyText, setStoryText] = useState('')
    const [videoLink, setVideoLink] = useState('')
    const [pendingMedia, setPendingMedia] = useState<TestimonialMediaItem[]>([])
    const [uploadingError, setUploadingError] = useState('')
    const [submitSuccess, setSubmitSuccess] = useState('')

    const videoInputRef = useRef<HTMLInputElement>(null)
    const screenshotInputRef = useRef<HTMLInputElement>(null)
    const imageInputRef = useRef<HTMLInputElement>(null)

    const refresh = () => setItems(loadTestimonials(moderatorMode))

    const handleFilesSelected = async (
        files: FileList | null,
        mediaType: TestimonialMediaType
    ) => {
        if (!files || files.length === 0) return
        setUploadingError('')
        try {
            const added: TestimonialMediaItem[] = []
            for (const file of Array.from(files)) {
                const url = await readFileAsMediaUrl(file)
                added.push({
                    id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    type: mediaType,
                    url,
                    fileName: file.name,
                    caption:
                        mediaType === 'video'
                            ? 'Client Video Testimonial'
                            : mediaType === 'screenshot'
                              ? 'Result / Chat Screenshot'
                              : 'Transformation Photo',
                })
            }
            setPendingMedia((prev) => [...prev, ...added])
        } catch {
            setUploadingError('Could not read one of the selected files. Please try again.')
        }
    }

    const handleAddVideoUrl = () => {
        const trimmed = videoLink.trim()
        if (!trimmed) return
        setPendingMedia((prev) => [
            ...prev,
            {
                id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'video',
                url: trimmed,
                fileName: 'Video Link',
                caption: 'Client Video Story',
            },
        ])
        setVideoLink('')
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!storyText.trim() && pendingMedia.length === 0) {
            setUploadingError('Please enter your testimonial text or upload a video, screenshot, or image.')
            return
        }
        addTestimonial({
            clientName: clientName || '3Ms Member',
            protocolTitle,
            rating,
            headline: headline || 'My 3Ms Experience',
            storyText,
            media: pendingMedia,
            status: 'approved',
        })
        setHeadline('')
        setStoryText('')
        setPendingMedia([])
        setShowUploadForm(false)
        setSubmitSuccess('Thank you! Your testimonial has been published to the wall.')
        refresh()
    }

    const filtered = filterTestimonials(items, filter)

    const isExternalVideoEmbed = (url: string) =>
        /youtube\.com|youtu\.be|vimeo\.com/i.test(url)

    const toYouTubeEmbedUrl = (url: string): string | null => {
        const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/)
        return match ? `https://www.youtube.com/embed/${match[1]}` : null
    }

    return (
        <div>
            {/* Header & Upload Trigger */}
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 16,
                }}
            >
                <div>
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 800,
                            letterSpacing: 1,
                            textTransform: 'uppercase',
                            color: '#b48a14',
                        }}
                    >
                        Verified Client Proof
                    </span>
                    <h2 style={{ margin: '4px 0 4px', fontSize: 24, fontFamily: "'Playfair Display', Georgia, serif", color: '#113222' }}>
                        Client Testimonials &amp; Transformations
                    </h2>
                    <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
                        Real videos, app &amp; lab screenshots, before/after photos, and client stories.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setShowUploadForm((prev) => !prev)
                        setSubmitSuccess('')
                    }}
                    style={{
                        padding: '10px 16px',
                        borderRadius: 12,
                        border: '1px solid #c69e4e',
                        background: '#113222',
                        color: '#d4af63',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                    }}
                >
                    {showUploadForm ? 'Close Upload Form' : '+ Upload Video / Screenshot / Story'}
                </button>
            </div>

            {submitSuccess && (
                <div
                    style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: '#ecfdf5',
                        border: '1px solid #34d399',
                        color: '#065f46',
                        fontSize: 13,
                        fontWeight: 600,
                        marginBottom: 14,
                    }}
                >
                    {submitSuccess}
                </div>
            )}

            {/* Upload Form */}
            {showUploadForm && (
                <form
                    onSubmit={handleSubmit}
                    style={{
                        background: '#ffffff',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: 16,
                        padding: 18,
                        marginBottom: 20,
                    }}
                >
                    <h3 style={{ margin: '0 0 12px', fontSize: 16, color: '#064e3b' }}>
                        Share a Testimonial (Video, Screenshot, Image &amp; Text)
                    </h3>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                            gap: 10,
                            marginBottom: 10,
                        }}
                    >
                        <input
                            type="text"
                            placeholder="Your Name (e.g. Ananya S.)"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            style={inputStyle}
                        />
                        <select
                            value={protocolTitle}
                            onChange={(e) => setProtocolTitle(e.target.value)}
                            style={inputStyle}
                        >
                            {PROTOCOL_OPTIONS.map((p) => (
                                <option key={p} value={p}>
                                    {p}
                                </option>
                            ))}
                        </select>
                        <select
                            value={rating}
                            onChange={(e) => setRating(Number(e.target.value))}
                            style={inputStyle}
                        >
                            {[5, 4, 3, 2, 1].map((r) => (
                                <option key={r} value={r}>
                                    {'★'.repeat(r)} ({r}/5 Rating)
                                </option>
                            ))}
                        </select>
                    </div>

                    <input
                        type="text"
                        placeholder="Headline (e.g. Lost 7 kg & reversed pre-diabetes in 10 weeks)"
                        value={headline}
                        onChange={(e) => setHeadline(e.target.value)}
                        style={{ ...inputStyle, width: '100%', marginBottom: 10, boxSizing: 'border-box' }}
                    />

                    <textarea
                        rows={3}
                        placeholder="Write your detailed experience or client quote..."
                        value={storyText}
                        onChange={(e) => setStoryText(e.target.value)}
                        style={{ ...inputStyle, width: '100%', marginBottom: 12, boxSizing: 'border-box' }}
                    />

                    {/* Hidden file inputs */}
                    <input
                        ref={videoInputRef}
                        type="file"
                        accept="video/*"
                        multiple
                        style={{ display: 'none' }}
                        onChange={(e) => handleFilesSelected(e.target.files, 'video')}
                    />
                    <input
                        ref={screenshotInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: 'none' }}
                        onChange={(e) => handleFilesSelected(e.target.files, 'screenshot')}
                    />
                    <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: 'none' }}
                        onChange={(e) => handleFilesSelected(e.target.files, 'image')}
                    />

                    {/* Media Upload Buttons */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                        <button
                            type="button"
                            onClick={() => videoInputRef.current?.click()}
                            style={mediaBtnStyle('#1d4ed8', '#eff6ff')}
                        >
                            🎬 Upload Video
                        </button>
                        <button
                            type="button"
                            onClick={() => screenshotInputRef.current?.click()}
                            style={mediaBtnStyle('#065f46', '#ecfdf5')}
                        >
                            📱 Upload Screenshot
                        </button>
                        <button
                            type="button"
                            onClick={() => imageInputRef.current?.click()}
                            style={mediaBtnStyle('#92400e', '#fffbeb')}
                        >
                            🖼️ Upload Photo / Image
                        </button>
                    </div>

                    {/* Optional Video URL input */}
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                        <input
                            type="url"
                            placeholder="Or paste YouTube / MP4 video link..."
                            value={videoLink}
                            onChange={(e) => setVideoLink(e.target.value)}
                            style={{ ...inputStyle, flex: 1 }}
                        />
                        <button
                            type="button"
                            onClick={handleAddVideoUrl}
                            style={{
                                padding: '8px 12px',
                                borderRadius: 10,
                                border: '1px solid #cbd5e1',
                                background: '#f8fafc',
                                fontWeight: 600,
                                fontSize: 12,
                                cursor: 'pointer',
                            }}
                        >
                            Add Link
                        </button>
                    </div>

                    {/* Pending Media Previews */}
                    {pendingMedia.length > 0 && (
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                                gap: 10,
                                marginBottom: 12,
                            }}
                        >
                            {pendingMedia.map((m) => (
                                <div
                                    key={m.id}
                                    style={{
                                        border: '1px solid #e2e8f0',
                                        borderRadius: 10,
                                        padding: 6,
                                        background: '#f8fafc',
                                        position: 'relative',
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: 10,
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            color: '#065f46',
                                            display: 'block',
                                            marginBottom: 4,
                                        }}
                                    >
                                        {m.type}
                                    </span>
                                    {m.type === 'video' ? (
                                        <video
                                            src={m.url}
                                            controls
                                            style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 6 }}
                                        />
                                    ) : (
                                        <img
                                            src={m.url}
                                            alt={m.caption || 'Upload preview'}
                                            style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 6 }}
                                        />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setPendingMedia((prev) => prev.filter((item) => item.id !== m.id))
                                        }
                                        style={{
                                            marginTop: 4,
                                            width: '100%',
                                            padding: '4px 6px',
                                            borderRadius: 6,
                                            border: 'none',
                                            background: '#fee2e2',
                                            color: '#991b1b',
                                            fontSize: 11,
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {uploadingError && (
                        <p style={{ color: '#dc2626', fontSize: 12, margin: '0 0 10px' }}>{uploadingError}</p>
                    )}

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            padding: '11px 16px',
                            borderRadius: 12,
                            border: 'none',
                            background: 'linear-gradient(135deg, #065f46, #b48a14)',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: 14,
                            cursor: 'pointer',
                        }}
                    >
                        Publish Testimonial
                    </button>
                </form>
            )}

            {/* Filter Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {(
                    [
                        { id: 'all', label: 'All' },
                        { id: 'video', label: '🎬 Videos' },
                        { id: 'screenshot', label: '📱 Screenshots' },
                        { id: 'image', label: '🖼️ Photos' },
                        { id: 'text', label: '💬 Text Stories' },
                    ] as const
                ).map((tab) => {
                    const active = filter === tab.id
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFilter(tab.id)}
                            style={{
                                padding: '7px 14px',
                                borderRadius: 999,
                                border: active ? '1.5px solid #c69e4e' : '1px solid #d7d0c1',
                                background: active ? '#113222' : '#ffffff',
                                color: active ? '#d4af63' : '#113222',
                                fontSize: 12.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                            }}
                        >
                            {tab.label}
                        </button>
                    )
                })}
            </div>

            {/* Testimonials Grid */}
            {filtered.length === 0 ? (
                <div
                    style={{
                        padding: 24,
                        textAlign: 'center',
                        borderRadius: 14,
                        border: '1px dashed #cbd5e1',
                        color: '#64748b',
                        fontSize: 13,
                    }}
                >
                    No testimonials in this category yet. Click <strong>Upload Video / Screenshot / Story</strong> to add one!
                </div>
            ) : (
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                        gap: 16,
                    }}
                >
                    {filtered.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #dfd8c8',
                                borderRadius: 16,
                                padding: 16,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 10,
                                boxShadow: '0 4px 14px rgba(17, 50, 34, 0.05)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 14.5, color: '#113222' }}>
                                        {item.clientName}
                                    </div>
                                    <div style={{ fontSize: 11.5, color: '#9a7426', fontWeight: 700 }}>
                                        {item.protocolTitle}
                                    </div>
                                </div>
                                <div style={{ color: '#c69e4e', fontSize: 13.5, fontWeight: 700 }}>
                                    {'★'.repeat(item.rating)}
                                </div>
                            </div>

                            <div style={{ fontWeight: 700, fontSize: 15, fontFamily: "'Playfair Display', Georgia, serif", color: '#113222' }}>
                                {item.headline}
                            </div>

                            {item.storyText && (
                                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: '#466052' }}>
                                    {item.storyText}
                                </p>
                            )}

                            {/* Media attachments */}
                            {item.media.length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {item.media.map((m) => {
                                        const ytEmbed = m.type === 'video' && isExternalVideoEmbed(m.url)
                                            ? toYouTubeEmbedUrl(m.url)
                                            : null
                                        return (
                                            <div
                                                key={m.id}
                                                style={{
                                                    borderRadius: 10,
                                                    overflow: 'hidden',
                                                    border: '1px solid #e2e8f0',
                                                    background: '#f8fafc',
                                                }}
                                            >
                                                {m.type === 'video' ? (
                                                    ytEmbed ? (
                                                        <iframe
                                                            src={ytEmbed}
                                                            title={m.caption || item.headline}
                                                            style={{ width: '100%', height: 185, border: 0 }}
                                                            allowFullScreen
                                                        />
                                                    ) : (
                                                        <video
                                                            src={m.url}
                                                            controls
                                                            style={{ width: '100%', maxHeight: 210, display: 'block' }}
                                                        />
                                                    )
                                                ) : (
                                                    <img
                                                        src={m.url}
                                                        alt={m.caption || item.headline}
                                                        onClick={() => setLightboxItem(m)}
                                                        style={{
                                                            width: '100%',
                                                            maxHeight: 200,
                                                            objectFit: 'cover',
                                                            display: 'block',
                                                            cursor: 'zoom-in',
                                                        }}
                                                    />
                                                )}
                                                <div
                                                    style={{
                                                        padding: '5px 8px',
                                                        fontSize: 11,
                                                        color: '#475569',
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                    }}
                                                >
                                                    <span>
                                                        {m.type === 'screenshot'
                                                            ? '📱 Screenshot'
                                                            : m.type === 'video'
                                                              ? '🎬 Video'
                                                              : '🖼️ Photo'}
                                                    </span>
                                                    {m.caption && <span>{m.caption}</span>}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}

                            {moderatorMode && (
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: 8,
                                        paddingTop: 8,
                                        borderTop: '1px solid #f1f5f9',
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => {
                                            updateTestimonialStatus(
                                                item.id,
                                                item.status === 'approved' ? 'pending' : 'approved'
                                            )
                                            refresh()
                                        }}
                                        style={{
                                            flex: 1,
                                            padding: '6px 10px',
                                            borderRadius: 8,
                                            border: '1px solid #cbd5e1',
                                            background: item.status === 'approved' ? '#ecfdf5' : '#fffbeb',
                                            color: item.status === 'approved' ? '#065f46' : '#92400e',
                                            fontSize: 11.5,
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {item.status === 'approved' ? '✓ Published' : 'Approve & Publish'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            deleteTestimonial(item.id)
                                            refresh()
                                        }}
                                        style={{
                                            padding: '6px 10px',
                                            borderRadius: 8,
                                            border: 'none',
                                            background: '#fee2e2',
                                            color: '#991b1b',
                                            fontSize: 11.5,
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Image / Screenshot Lightbox */}
            {lightboxItem && (
                <div
                    onClick={() => setLightboxItem(null)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 20,
                        zIndex: 9999,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            maxWidth: 760,
                            width: '100%',
                            background: '#ffffff',
                            borderRadius: 16,
                            padding: 12,
                        }}
                    >
                        <img
                            src={lightboxItem.url}
                            alt={lightboxItem.caption || 'Preview'}
                            style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 10 }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                            <span style={{ fontSize: 13, color: '#334155' }}>{lightboxItem.caption}</span>
                            <button
                                type="button"
                                onClick={() => setLightboxItem(null)}
                                style={{
                                    padding: '6px 12px',
                                    borderRadius: 8,
                                    border: 'none',
                                    background: '#065f46',
                                    color: '#ffffff',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

const inputStyle: React.CSSProperties = {
    padding: '9px 12px',
    borderRadius: 10,
    border: '1px solid #cbd5e1',
    fontSize: 13,
    color: '#0f172a',
    background: '#f8fafc',
}

function mediaBtnStyle(color: string, bg: string): React.CSSProperties {
    return {
        padding: '8px 12px',
        borderRadius: 10,
        border: `1px solid ${color}44`,
        background: bg,
        color,
        fontSize: 12.5,
        fontWeight: 700,
        cursor: 'pointer',
    }
}
