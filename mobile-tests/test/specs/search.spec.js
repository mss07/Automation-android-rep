/**
 * TC-010 ... TC-018 — global search.
 *
 * TC-011 is intentionally strict: the product spec requires a 3-character
 * minimum, and an earlier exploration pass recorded the app returning results for
 * two characters. If that is still true this case fails, which is the correct
 * outcome rather than a softened assertion.
 */
const { expect } = require('expect')
const { requireAuth } = require('../fixtures/app')
const { step } = require('../helpers/step')
const HomePage = require('../pageobjects/home.page')
const SearchPage = require('../pageobjects/search.page')
const BookDetailPage = require('../pageobjects/bookdetail.page')
const SEARCH = require('../data/search-terms.json')

beforeEach(async () => { await requireAuth() })
afterEach(async () => { await HomePage.goHome().catch(() => {}) })

const resultTitles = async () => SearchPage.resultTexts()

describe('TC-010 Global search with exactly 3 characters returns results', () => {
    it('returns matching books for "the"', async () => {
        await step(`Search "${SEARCH.global.valid}"`, () => SearchPage.search(SEARCH.global.valid))
        const count = await SearchPage.resultCount()
        expect(count).toBeGreaterThan(0)

        const titles = await resultTitles()
        console.log(`Search results (${count}): ${titles.slice(0, 5).join(' | ')}`)
        expect(titles.join(' ').toLowerCase()).toContain(SEARCH.global.expectedSampleTitle)
    })
})

describe('TC-011 Global search does not run below 3 characters', () => {
    it('produces no results for a 2-character query', async () => {
        await SearchPage.search('th')
        const count = await SearchPage.resultCount()
        const message = await SearchPage.noResultText()
        console.log(`2-char query -> results=${count} message="${message}"`)

        // Spec: a minimum of 3 characters. Either no results, or an explicit hint.
        expect(count === 0 || message.length > 0).toBe(true)
    })
})

describe('TC-012 Global search with empty input', () => {
    it('does not crash and produces no result grid', async () => {
        await SearchPage.search('')
        // The app must stay alive on the search screen.
        expect(await SearchPage.field.isExisting()).toBe(true)
        expect(await SearchPage.resultCount()).toBe(0)
    })
})

describe('TC-013 Global search with special characters', () => {
    it('handles "@#$" without crashing', async () => {
        await SearchPage.search('@#$')
        expect(await SearchPage.field.isExisting()).toBe(true)
        const count = await SearchPage.resultCount()
        const message = await SearchPage.noResultText()
        console.log(`special chars -> results=${count} message="${message}"`)
        expect(count > 0 || message.length > 0).toBe(true)
    })
})

describe('TC-014 Global search with no matches shows a no-result state', () => {
    it('shows an explicit empty state with no stale cards', async () => {
        await SearchPage.search(SEARCH.noResults)
        const count = await SearchPage.resultCount()
        const message = await SearchPage.noResultText()
        console.log(`no-match query -> results=${count} message="${message}"`)

        expect(count).toBe(0)
        expect(message.length).toBeGreaterThan(0)
    })
})

describe('TC-015 Global search ignores the profile language and age filters', () => {
    it('returns books in languages outside the profile set', async () => {
        await SearchPage.search(SEARCH.global.valid)
        const titles = await resultTitles()
        expect(titles.length).toBeGreaterThan(0)

        // A non-Latin title proves the search is not limited to the profile's
        // English/Assamese/Bodo/Dogri/Gujarati/Kannada selection.
        const nonLatin = titles.filter((t) => /[\u0900-\u0DFF]/.test(t))
        console.log(`Non-Latin titles among results: ${nonLatin.length}`)
        expect(nonLatin.length).toBeGreaterThan(0)
    })
})

describe('TC-016 A search result opens Book Detail and Back returns to the results', () => {
    it('opens the book and returns with the query intact', async () => {
        await SearchPage.search(SEARCH.global.valid)
        expect(await SearchPage.resultCount()).toBeGreaterThan(0)

        const card = (await $$('id=bookname'))[0]
        await card.click()
        await browser.pause(3000)

        expect(await BookDetailPage.marker.isExisting()).toBe(true)
        const detailTitle = (await BookDetailPage.title.getText()).trim()
        console.log(`Opened from search: ${detailTitle}`)

        await BookDetailPage.goBack()
        expect(await SearchPage.resultCount()).toBeGreaterThan(0)
        expect(await SearchPage.queryValue()).toContain(SEARCH.global.valid)
    })
})

describe('TC-018 Global search accepts a maximum-length query', () => {
    it('survives a 100-character query', async () => {
        const long = 'a'.repeat(100)
        await SearchPage.search(long)

        expect(await SearchPage.field.isExisting()).toBe(true)
        const count = await SearchPage.resultCount()
        const message = await SearchPage.noResultText()
        console.log(`long query -> results=${count} message="${message}"`)
        expect(count > 0 || message.length > 0).toBe(true)
    })
})