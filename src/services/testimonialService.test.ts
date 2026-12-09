import { describe, it, expect, beforeEach } from 'vitest'
import {
    loadTestimonials,
    addTestimonial,
    updateTestimonialStatus,
    deleteTestimonial,
    filterTestimonials,
    resetTestimonialsStoreForTests,
} from './testimonialService'

describe('testimonialService', () => {
    beforeEach(() => {
        resetTestimonialsStoreForTests()
    })

    it('loads seeded approved testimonials by default', () => {
        const items = loadTestimonials()
        expect(items.length).toBeGreaterThanOrEqual(3)
        expect(items.every((i) => i.status === 'approved')).toBe(true)
    })

    it('adds a multimedia testimonial with video, screenshot, image, and text', () => {
        const created = addTestimonial({
            clientName: 'Priya Nair',
            protocolTitle: 'Athletic Performance',
            rating: 5,
            headline: 'Dropped 6 kg in 8 weeks',
            storyText: 'Loved the daily workout videos and meal logging.',
            media: [
                { id: 'v1', type: 'video', url: 'https://example.com/demo.mp4', caption: 'Video review' },
                { id: 's1', type: 'screenshot', url: 'data:image/png;base64,AAA', caption: 'Chat screenshot' },
                { id: 'i1', type: 'image', url: 'data:image/jpeg;base64,BBB', caption: 'Before/after photo' },
            ],
            status: 'pending',
        })

        expect(created.id).toBeTruthy()
        expect(created.media).toHaveLength(3)

        // Pending item should appear when includePending=true, not when false
        const publicList = loadTestimonials(false)
        expect(publicList.some((t) => t.id === created.id)).toBe(false)

        const allList = loadTestimonials(true)
        expect(allList.some((t) => t.id === created.id)).toBe(true)
    })

    it('filters testimonials by media type (video, screenshot, image, text)', () => {
        addTestimonial({
            clientName: 'Arjun',
            protocolTitle: 'Combat Sport Specific',
            rating: 5,
            headline: 'Fight camp video',
            storyText: 'Great conditioning.',
            media: [{ id: 'vid_1', type: 'video', url: 'blob:demo' }],
        })

        const all = loadTestimonials(true)
        expect(filterTestimonials(all, 'video').some((t) => t.clientName === 'Arjun')).toBe(true)
        expect(filterTestimonials(all, 'screenshot').some((t) => t.id === 't_seed_1')).toBe(true)
        expect(filterTestimonials(all, 'image').some((t) => t.id === 't_seed_2')).toBe(true)
        expect(filterTestimonials(all, 'text').length).toBeGreaterThanOrEqual(3)
    })

    it('approves and deletes testimonials cleanly', () => {
        const created = addTestimonial({
            clientName: 'Pending Client',
            protocolTitle: 'Injury Prevention & Rehab',
            rating: 4,
            headline: 'Knee pain gone',
            storyText: 'Rehab track worked well.',
            media: [],
            status: 'pending',
        })

        updateTestimonialStatus(created.id, 'approved')
        expect(loadTestimonials(false).some((t) => t.id === created.id)).toBe(true)

        deleteTestimonial(created.id)
        expect(loadTestimonials(true).some((t) => t.id === created.id)).toBe(false)
    })
})
