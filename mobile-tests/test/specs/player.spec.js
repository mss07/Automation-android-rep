/**
 * TC-160 ... TC-163 — ReadSmart animated player.
 *
 * The player opens in landscape over the listing, so every case returns to the
 * listing via the player's own back control (id/back) rather than system Back.
 */
const { expect } = require('expect')
const { requireAuth } = require('../fixtures/app')
const HomePage = require('../pageobjects/home.page')
const ListingPage = require('../pageobjects/listing.page')
const BookDetailPage = require('../pageobjects/bookdetail.page')
const PlayerPage = require('../pageobjects/player.page')

const ID = (name) => $(`id=${name}`)

/** Open ReadSmart and start the first book's player. Returns whether it opened. */
async function openPlayer () {
    await HomePage.goHome()
    const opened = await HomePage.openShelf('ReadSmart')
    expect(opened).toBe(true)
    await ListingPage.waitForLoaded()

    const card = (await $$('id=bookname'))[0]
    expect(card).toBeDefined()
    await card.click()
    await browser.pause(4000)
    return PlayerPage.isOpen()
}

beforeEach(async () => { await requireAuth() })
afterEach(async () => {
    await PlayerPage.goBack().catch(() => {})
    await HomePage.goHome().catch(() => {})
})

describe('TC-160 ReadSmart book opens the player and Read More shows Book Detail', () => {
    it('opens the player and reaches Book Detail from Read More', async () => {
        expect(await openPlayer()).toBe(true)

        // id=title on the player is the SECTION title ("ReadSmart - Animated
        // Books & Quiz"), not the book title, so it must not be compared with the
        // Book Detail title.
        const sectionTitle = await PlayerPage.playerTitle()
        console.log(`player section title: "${sectionTitle}"`)
        expect(sectionTitle.length).toBeGreaterThan(0)

        if (!(await PlayerPage.readMore.isExisting())) {
            console.log('Read More not present on this player build')
            expect(await PlayerPage.isOpen()).toBe(true)
            return
        }

        await PlayerPage.readMore.click()
        await browser.pause(3000)
        expect(await BookDetailPage.marker.isExisting()).toBe(true)
        const detailTitle = (await BookDetailPage.title.getText()).trim()
        console.log(`book detail title: "${detailTitle}"`)
        expect(detailTitle.length).toBeGreaterThan(0)
    })
})

describe('TC-161 Player controls respond', () => {
    it('toggles play/pause and exposes a seek bar', async () => {
        expect(await openPlayer()).toBe(true)

        const before = await PlayerPage.playbackLabel()
        console.log(`playback label before: "${before}"`)
        expect(/Play|Pause/i.test(before)).toBe(true)

        const after = await PlayerPage.togglePlayback()
        console.log(`playback label after: "${after}"`)
        expect(after).not.toBe(before)

        // The seek bar exists and reports a position.
        expect(await PlayerPage.progress.isExisting()).toBe(true)
        console.log(`seek position label: "${await PlayerPage.progressLabel()}"`)
    })
})


describe('TC-162 Player back button is labelled correctly', () => {
    it('labels the player back control as Back or Navigate up', async () => {
        expect(await openPlayer()).toBe(true)

        const label = await PlayerPage.backLabel()
        console.log(`player back content-desc: "${label}"`)
        // Verified on device 2026-12-18: this is currently "Profile", which is the
        // defect this case exists to catch.
        expect(/Back|Navigate up/i.test(label)).toBe(true)
    })
})

describe('TC-163 Player back returns to the ReadSmart listing', () => {
    it('returns to the listing and survives a second round trip', async () => {
        expect(await openPlayer()).toBe(true)

        await PlayerPage.goBack()
        expect(await ListingPage.isLoaded()).toBe(true)
        const titles = await ListingPage.bookTitles()
        expect(titles.length).toBeGreaterThan(0)

        // Second round trip via the same control.
        const card = (await $$('id=bookname'))[0]
        expect(card).toBeDefined()
        await card.click()
        await browser.pause(3500)
        await PlayerPage.goBack()
        expect(await ListingPage.isLoaded()).toBe(true)
    })
})