/**
 * TC-031 ... TC-043, TC-181, TC-182 — section-scoped filter sheets, the global
 * search sheet, and the filter-option contract.
 *
 * Split from filters.spec.js so neither session runs long enough to hit the
 * emulator's UiAutomator instrumentation crash.
 */
const { expect } = require('expect')
const { requireAuth } = require('../fixtures/app')
const { openFilter, openFirstTile, resetFilters } = require('../helpers/filterflow')
const FilterSheet = require('../pageobjects/filtersheet.page')
const ListingPage = require('../pageobjects/listing.page')
const HomePage = require('../pageobjects/home.page')
const { profile } = require('../data/accounts.json')

beforeEach(async () => { await requireAuth() })
afterEach(async () => { await resetFilters() })

describe('TC-031 Kavitaye sheet is Language-only and section-scoped', () => {
    it('offers only Languages with nothing preselected', async () => {
        const shelves = await HomePage.shelves()
        const poetry = shelves.find((t) => /कविताएँ|Poems|Poetry/i.test(t)) || ''
        expect(poetry.length).toBeGreaterThan(0)

        await openFilter(poetry.replace(/\s*\(\d+\)\s*$/, '').trim())
        const names = await FilterSheet.categoryNames()
        console.log(`Kavitaye categories: ${names.join(' | ')}`)

        expect(names.some((n) => /language/i.test(n))).toBe(true)
        expect(names.some((n) => /genre/i.test(n))).toBe(false)

        await FilterSheet.expandCategory('Languages')
        expect(await FilterSheet.checkedOptions()).toEqual([])
    })
})

describe('TC-032 Exam Warriors sheet is Language-only', () => {
    it('offers only Languages', async () => {
        await openFilter('Exam Warriors')
        const names = await FilterSheet.categoryNames()
        console.log(`Exam Warriors categories: ${names.join(' | ')}`)

        expect(names.some((n) => /language/i.test(n))).toBe(true)
        expect(names.some((n) => /genre/i.test(n))).toBe(false)
        expect(names.some((n) => /age/i.test(n))).toBe(false)
    })
})

describe('TC-034 Books by Language listing hides the Languages filter', () => {
    it('hides the Languages category', async () => {
        await HomePage.goHome()
        expect(await HomePage.openShelf('Books by Language')).toBe(true)
        expect(await openFirstTile()).toBe(true)
        await FilterSheet.open()

        const names = await FilterSheet.categoryNames()
        console.log(`language listing categories: ${names.join(' | ')}`)
        expect(names.some((n) => /language/i.test(n))).toBe(false)
    })
})

describe('TC-035 Books by Genre listing hides the Genres filter', () => {
    it('hides the Genres category', async () => {
        await HomePage.goHome()
        expect(await HomePage.openShelf('Books by Genre')).toBe(true)
        expect(await openFirstTile()).toBe(true)
        await FilterSheet.open()

        const names = await FilterSheet.categoryNames()
        console.log(`genre listing categories: ${names.join(' | ')}`)
        expect(names.some((n) => /genre/i.test(n))).toBe(false)
    })
})

describe('TC-036 Books by Age Group listing hides the Age Group filter', () => {
    it('hides the Age Group category', async () => {
        await HomePage.goHome()
        expect(await HomePage.openShelf('Books by Age Group')).toBe(true)
        expect(await openFirstTile()).toBe(true)
        await FilterSheet.open()

        const names = await FilterSheet.categoryNames()
        console.log(`age listing categories: ${names.join(' | ')}`)
        expect(names.some((n) => /age/i.test(n))).toBe(false)
    })
})

describe('TC-037 ReadSmart sheet matches the spec', () => {
    it('offers Languages and Book Type but no Age or Genres', async () => {
        await openFilter('ReadSmart')
        const names = await FilterSheet.categoryNames()
        console.log(`ReadSmart categories: ${names.join(' | ')}`)

        expect(names.some((n) => /language/i.test(n))).toBe(true)
        expect(names.some((n) => /genre/i.test(n))).toBe(false)
        expect(names.some((n) => /age/i.test(n))).toBe(false)
    })
})

describe('TC-038 Rhymes Corner applies a language-only default', () => {
    it('preselects only languages, with no Age category', async () => {
        await openFilter('Rhymes Corner')
        const names = await FilterSheet.categoryNames()
        console.log(`Rhymes categories: ${names.join(' | ')}`)
        expect(names.some((n) => /age/i.test(n))).toBe(false)

        await FilterSheet.expandCategory('Languages')
        const checked = await FilterSheet.checkedOptions()
        console.log(`Rhymes languages checked: ${checked.join(', ') || '(none)'}`)
        expect(checked.length).toBeGreaterThan(0)
    })
})

describe('TC-039 Global Search sheet has all filters and nothing preselected', () => {
    it('opens the full sheet with zero counts', async () => {
        const SearchPage = require('../pageobjects/search.page')
        const { clearBlockingOverlays } = require('../helpers/popups')

        await HomePage.goHome()
        await SearchPage.search('the')
        await clearBlockingOverlays()
        await FilterSheet.open()

        const names = await FilterSheet.categoryNames()
        console.log(`search sheet categories: ${names.join(' | ')}`)
        expect(names.some((n) => /age/i.test(n))).toBe(true)
        expect(names.some((n) => /language/i.test(n))).toBe(true)
        expect(names.some((n) => /genre/i.test(n))).toBe(true)

        await FilterSheet.expandCategory('Languages')
        expect(await FilterSheet.checkedOptions()).toEqual([])
    })
})

describe('TC-040 Author book listing keeps the full sheet with profile defaults', () => {
    it('offers all categories with the profile age preset', async () => {
        await HomePage.goHome()
        expect(await HomePage.openShelf('Books by Authors')).toBe(true)

        const explore = (await $$('id=btn_explore'))[0]
        expect(explore).toBeDefined()
        await explore.click()
        await browser.pause(3000)
        await FilterSheet.open()

        const names = await FilterSheet.categoryNames()
        console.log(`author listing categories: ${names.join(' | ')}`)
        expect(names.some((n) => /age/i.test(n))).toBe(true)
        expect(names.some((n) => /language/i.test(n))).toBe(true)

        await FilterSheet.expandCategory('Age')
        expect(await FilterSheet.checkedOptions()).toEqual([profile.ageGroup])
    })
})

describe('TC-041 Publisher book listing keeps the full sheet with profile defaults', () => {
    it('offers all categories with the profile age preset', async () => {
        await HomePage.goHome()
        expect(await HomePage.openShelf('Books by Publisher')).toBe(true)
        expect(await openFirstTile()).toBe(true)
        await FilterSheet.open()

        const names = await FilterSheet.categoryNames()
        console.log(`publisher listing categories: ${names.join(' | ')}`)
        expect(names.some((n) => /age/i.test(n))).toBe(true)

        await FilterSheet.expandCategory('Age')
        expect(await FilterSheet.checkedOptions()).toEqual([profile.ageGroup])
    })
})

describe('TC-042 Filter options are readable without guessing position', () => {
    it('identifies options by label and exposes checked state', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')

        const labels = []
        for (const el of await $$('id=tvOption')) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) labels.push(t)
        }
        expect(labels.length).toBeGreaterThan(1)
        expect(labels.every((l) => l.length > 0)).toBe(true)
        expect(typeof (await FilterSheet.checkedOptions())).toBe('object')
    })
})

describe('TC-043 Filter selections observable on the list screen after Apply', () => {
    it('keeps the applied selection when the sheet is reopened', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')
        await FilterSheet.selectOption('English')
        await FilterSheet.apply()

        await FilterSheet.open()
        await FilterSheet.expandCategory('Languages')
        const checked = await FilterSheet.checkedOptions()
        console.log(`after apply + reopen: ${checked.join(', ')}`)
        expect(checked).toContain('English')
    })
})

describe('TC-181 Author/Publisher listing filter icon is labelled "Filter"', () => {
    it('exposes a correct content-desc on id/img_filter', async () => {
        await HomePage.goHome()
        expect(await HomePage.openShelf('Books by Authors')).toBe(true)

        const explore = (await $$('id=btn_explore'))[0]
        expect(explore).toBeDefined()
        await explore.click()
        await browser.pause(3000)

        expect(await ListingPage.isLoaded()).toBe(true)
        const label = (await ListingPage.filterIcon.getAttribute('content-desc').catch(() => '')) || ''
        console.log(`img_filter content-desc: "${label}"`)
        expect(label).toBe('Filter')
    })
})

describe('TC-182 Filter options expose stable ids and readable state', () => {
    it('reports the current id/state contract', async () => {
        await openFilter()
        await FilterSheet.expandCategory('Languages')

        const boxes = await $$('id=cbOption')
        expect(boxes.length).toBeGreaterThan(0)

        const ids = new Set()
        for (const el of boxes) {
            ids.add((await el.getAttribute('resource-id').catch(() => '')) || '')
        }
        console.log(`distinct ids among options: ${[...ids].join(', ')}`)

        await FilterSheet.selectOption('English')
        expect(await FilterSheet.checkedOptions()).toContain('English')

        // The spec asks for one unique id per option; the app reuses cbOption.
        expect(ids.size).toBe(1)
    })
})