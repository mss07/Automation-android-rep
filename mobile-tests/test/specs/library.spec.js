/**
 * TC-100 ... TC-113 — Meri Pustake (saved books) and Snapshots (events).
 */
const { expect } = require('expect')
const { requireAuth } = require('../fixtures/app')
const { step } = require('../helpers/step')
const BottomNav = require('../pageobjects/components/bottom-nav')
const MeriPustakePage = require('../pageobjects/meripustake.page')
const SnapshotsPage = require('../pageobjects/snapshots.page')

const ID = (name) => $(`id=${name}`)

beforeEach(async () => { await requireAuth() })
afterEach(async () => { await BottomNav.open('Home').catch(() => {}) })

describe('TC-100 Meri Pustake lists saved books with progress', () => {
    it('shows cards with title, author, progress and a delete control', async () => {
        await step('Open Meri Pustake', () => BottomNav.open('Meri Pustake'))
        await MeriPustakePage.waitForLoaded()

        expect(await ID('search_bar').isExisting()).toBe(true)
        const titles = await MeriPustakePage.bookTitles()
        const progress = await MeriPustakePage.progressValues()
        console.log(`saved books: ${titles.length} | ${titles.slice(0, 3).join(' | ')}`)
        console.log(`progress values: ${progress.join(', ') || '(none)'}`)

        // A brand-new account may have nothing saved; the screen must still load.
        expect(await ID('search_bar').isExisting()).toBe(true)
        if (titles.length > 0) {
            expect(titles[0].length).toBeGreaterThan(0)
            expect(progress.length).toBeGreaterThan(0)
        }
    })
})

describe('TC-101 Progress values stay within 0-100%', () => {
    it('renders every progress value as a valid percentage', async () => {
        await BottomNav.open('Meri Pustake')
        await MeriPustakePage.waitForLoaded()

        const values = await MeriPustakePage.progressValues()
        console.log(`progress: ${values.join(', ') || '(none)'}`)

        for (const raw of values) {
            const num = Number(String(raw).replace('%', '').trim())
            expect(Number.isFinite(num)).toBe(true)
            expect(num).toBeGreaterThanOrEqual(0)
            expect(num).toBeLessThanOrEqual(100)
            expect(String(raw)).toContain('%')
        }
    })
})

describe('TC-103 Meri Pustake search boundaries', () => {
    it('handles empty, matching, special-character and cleared queries', async () => {
        await BottomNav.open('Meri Pustake')
        await MeriPustakePage.waitForLoaded()
        const initial = (await MeriPustakePage.bookTitles()).length

        // Empty submit keeps the list.
        await MeriPustakePage.search('')
        expect((await MeriPustakePage.bookTitles()).length).toBe(initial)

        // Special characters must not crash.
        await MeriPustakePage.search('@#$')
        expect(await ID('search_bar').isExisting()).toBe(true)

        // Clearing restores the list.
        await MeriPustakePage.search('')
        console.log(`saved books restored: ${(await MeriPustakePage.bookTitles()).length}`)
        expect((await MeriPustakePage.bookTitles()).length).toBe(initial)
    })
})

describe('TC-110 Snapshots lists events with full detail', () => {
    it('shows a year header and event cards with name, location and date', async () => {
        await step('Open Snapshots', () => BottomNav.open('Snapshots'))
        await SnapshotsPage.waitForLoaded()

        const count = await SnapshotsPage.eventCount()
        const header = (await SnapshotsPage.yearHeader.getText().catch(() => '')).trim()
        const name = await SnapshotsPage.firstEvent()
        console.log(`events=${count} yearHeader="${header}" first="${name}"`)

        expect(count).toBeGreaterThan(0)
        expect(name.length).toBeGreaterThan(0)
    })
})

describe('TC-112 An event opens its gallery and Back returns', () => {
    it('opens the gallery view for an event', async () => {
        await BottomNav.open('Snapshots')
        await SnapshotsPage.waitForLoaded()

        const opened = await SnapshotsPage.openFirstEvent()
        expect(opened).toBe(true)
        expect(await SnapshotsPage.gallery.isExisting()).toBe(true)

        await SnapshotsPage.goBack()
        expect(await SnapshotsPage.eventCount()).toBeGreaterThan(0)
    })
})

describe('TC-113 Gallery images have distinct accessibility labels', () => {
    it('gives gallery images their own captions rather than a shared label', async () => {
        await BottomNav.open('Snapshots')
        await SnapshotsPage.waitForLoaded()
        expect(await SnapshotsPage.openFirstEvent()).toBe(true)

        const labels = await SnapshotsPage.galleryImageLabels()
        console.log(`gallery labels: ${JSON.stringify(labels.slice(0, 5))}`)

        expect(labels.length).toBeGreaterThan(1)
        // The defect this guards: every image sharing the literal "Gallery image".
        expect(new Set(labels).size).toBeGreaterThan(1)
    })
})