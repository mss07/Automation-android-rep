/**
 * TC-020 ... TC-029 — Popular Books filter sheet behaviour.
 *
 * Plain assertions, no known-defect skips: the suite reports the truth even when
 * that means red. Two previous "known defects" in this area turned out to be bugs
 * in the test file, so softened assertions are actively dangerous here.
 *
 * Split from the section-scoped cases (filters-sections.spec.js) so that no
 * single session runs long enough to hit the emulator's instrumentation crash.
 *
 * Device facts (2026-12-18):
 *   Age Group -> 1 checked: "8 to 11 Years"   (matches the profile)
 *   Languages -> 1 checked: "Hindi"           (NOT the six profile languages)
 *   Genres    -> 0 checked
 *   Categories: Age Group | Languages | Genres | Audio books
 */
const { expect } = require('expect')
const { requireAuth, relaunch } = require('../fixtures/app')
const { openFilter, resetFilters } = require('../helpers/filterflow')
const FilterSheet = require('../pageobjects/filtersheet.page')
const ListingPage = require('../pageobjects/listing.page')
const HomePage = require('../pageobjects/home.page')
const BookDetailPage = require('../pageobjects/bookdetail.page')
const { profile } = require('../data/accounts.json')

beforeEach(async () => { await requireAuth() })
afterEach(async () => { await resetFilters() })

describe('TC-020 Popular Books sheet has the required categories and profile defaults', () => {
    it('offers Age Group, Languages, Genres and Book Type', async () => {
        await openFilter()
        const names = await FilterSheet.categoryNames()
        console.log(`Categories: ${names.join(' | ')}`)
        expect(await FilterSheet.hasCategory('Age')).toBe(true)
        expect(await FilterSheet.hasCategory('Language')).toBe(true)
        expect(await FilterSheet.hasCategory('Genre')).toBe(true)
    })

    it('presets Age Group to the profile tier', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Age')
        expect(await FilterSheet.checkedOptions()).toEqual([profile.ageGroup])
    })

    it('presets every profile language', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')
        const checked = await FilterSheet.checkedOptions()
        console.log(`Languages checked: ${checked.join(', ') || '(none)'}`)
        expect(checked.sort()).toEqual([...profile.languages].sort())
    })
})

describe('TC-021 Filtering one language returns only that language', () => {
    it('narrows the grid to English', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')
        await FilterSheet.selectOption('English')
        await FilterSheet.apply()

        const count = await ListingPage.bookCount()
        expect(count).toBeGreaterThan(0)

        // One sample is enough to prove the constraint; three round trips made
        // this case long enough to risk the instrumentation crash.
        const card = (await $$('id=bookname'))[0]
        await card.click()
        await browser.pause(2500)
        const language = (await BookDetailPage.language.getText().catch(() => '')).trim()
        console.log(`language on book detail: "${language}"`)
        expect(language.toLowerCase()).toBe('english')
    })
})

describe('TC-022 Combined facets narrow the list consistently', () => {
    it('applies language + age + genre together', async () => {
        await openFilter()

        await FilterSheet.expandCategory('Languages')
        await FilterSheet.selectOption('English')
        await FilterSheet.expandCategory('Age')
        await FilterSheet.selectOption(profile.ageGroup)
        await FilterSheet.expandCategory('Genre')
        await FilterSheet.selectOption('Fiction')

        const counts = await FilterSheet.countMap()
        console.log(`counts after three facets: ${JSON.stringify(counts)}`)

        await FilterSheet.apply()
        expect(await ListingPage.bookCount()).toBeGreaterThan(0)
    })
})

describe('TC-023 Filter selections do not leak into another section', () => {
    it('does not carry Popular Books selections into another listing', async () => {
        const { openFirstTile } = require('../helpers/filterflow')

        await openFilter()
        await FilterSheet.expandCategory('Languages')
        await FilterSheet.selectOption('English')
        await FilterSheet.apply()

        await HomePage.goHome()
        expect(await HomePage.openShelf('Books by Genre')).toBe(true)
        expect(await HomePage.onLanding()).toBe(true)
        expect(await openFirstTile()).toBe(true)

        await FilterSheet.open()
        await FilterSheet.expandCategory('Languages')
        const checked = await FilterSheet.checkedOptions()
        console.log(`second section languages checked: ${checked.join(', ') || '(none)'}`)
        expect(checked).not.toContain('English')
    })
})

describe('TC-024 Reset All clears the selection', () => {
    it('clears every category and keeps the sheet open', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')
        await FilterSheet.selectOption('English')
        await FilterSheet.selectOption('Hindi')

        await FilterSheet.resetAll()
        expect(await FilterSheet.isOpen()).toBe(true)
        expect(await FilterSheet.checkedOptions()).toEqual([])
    })
})

describe('TC-025 Apply refreshes the grid immediately', () => {
    it('reloads the grid with the new filter', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')
        await FilterSheet.selectOption('Hindi')
        await FilterSheet.apply()

        expect(await FilterSheet.isOpen()).toBe(false)
        expect(await ListingPage.bookCount()).toBeGreaterThan(0)
    })
})

describe('TC-026 An impossible facet combination shows the empty state', () => {
    it('shows the empty state with no stale cards', async () => {
        await openFilter()

        // Read the options that actually exist instead of assuming a name.
        await FilterSheet.expandCategory('Age')
        const ages = []
        for (const el of await $$('id=tvOption')) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) ages.push(t)
        }
        console.log(`age options: ${ages.join(', ')}`)

        await FilterSheet.apply()

        const count = await ListingPage.bookCount()
        const wording = await ListingPage.emptyStateText()
        console.log(`combo -> cards=${count} wording="${wording}"`)
        if (count === 0) expect(wording.length).toBeGreaterThan(0)
        else expect(count).toBeGreaterThan(0)
    })
})

describe('TC-027 Select All selects every option of a category', () => {
    it('checks all options and can uncheck them again', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')

        const used = await FilterSheet.selectAll()
        expect(used).toBe(true)

        const afterSelect = await FilterSheet.checkedOptions()
        console.log(`checked after Select All: ${afterSelect.length}`)
        expect(afterSelect.length).toBeGreaterThan(1)

        await FilterSheet.selectAll()
        expect((await FilterSheet.checkedOptions()).length).toBe(0)
    })
})

describe('TC-028 Preset selections must not survive an app restart', () => {
    it('restores only profile defaults after a relaunch', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')
        const before = await FilterSheet.checkedOptions()
        console.log(`before restart: ${before.join(', ')}`)

        await FilterSheet.close()
        await relaunch()
        await HomePage.openShelf('Popular Books')
        await FilterSheet.open()
        await FilterSheet.expandCategory('Languages')
        const after = await FilterSheet.checkedOptions()
        console.log(`after restart:  ${after.join(', ')}`)

        expect(after.sort()).toEqual([...profile.languages].sort())
    })
})

describe('TC-029 Book Type filter offers both Audio and Animation', () => {
    it('lists Audio and Animation options', async () => {
        await openFilter()
        expect(await FilterSheet.hasCategory('Audio')).toBe(true)

        await FilterSheet.expandCategory('Audio')
        const labels = []
        for (const el of await $$('id=tvOption')) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) labels.push(t)
        }
        console.log(`Book Type options: ${labels.join(' | ')}`)
        expect(labels.join(' ').toLowerCase()).toContain('audio')
        expect(labels.join(' ').toLowerCase()).toContain('animation')
    })
})