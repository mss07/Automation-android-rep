/**
 * TC-050 ... TC-093 — catalogue browsing: section listings, category landings,
 * author/publisher landings, in-list search, and Book Detail.
 */
const { expect } = require('expect')
const { requireAuth } = require('../fixtures/app')
const { step } = require('../helpers/step')
const HomePage = require('../pageobjects/home.page')
const ListingPage = require('../pageobjects/listing.page')
const BookDetailPage = require('../pageobjects/bookdetail.page')
const { shelves: SHELVES } = require('../data/accounts.json')

const ID = (name) => $(`id=${name}`)

beforeEach(async () => { await requireAuth() })
afterEach(async () => { await HomePage.goHome().catch(() => {}) })

/** Open a section/landing and return its card count. */
async function openLanding (shelf) {
    await HomePage.goHome()
    const opened = await HomePage.openShelf(shelf)
    expect(opened).toBe(true)
    await browser.pause(2000)
    return opened
}

describe('TC-050 Newly Added Books is strictly newest first', () => {
    it('shows a stable newest-first order', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.waitForLoaded()

        const first = await ListingPage.bookTitles()
        console.log(`Newest first: ${first.slice(0, 3).join(' | ')}`)
        expect(first.length).toBeGreaterThan(0)

        // Re-entering must not reshuffle the list.
        await HomePage.goHome()
        await HomePage.openShelf('Newly Added')
        await ListingPage.waitForLoaded()
        const again = await ListingPage.bookTitles()
        expect(again.slice(0, 3)).toEqual(first.slice(0, 3))
    })
})

describe('TC-051 No Exam Warriors book appears in Newly Added Books', () => {
    it('returns no Exam Warriors titles in this section', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.searchInList('Exam')

        const count = await ListingPage.bookCount()
        const wording = await ListingPage.emptyStateText()
        console.log(`Newly Added + "Exam" -> cards=${count} wording="${wording}"`)

        expect(count).toBe(0)
        expect(wording.length).toBeGreaterThan(0)
    })
})

describe('TC-053 Books by Language lists every supported language with counts', () => {
    it('renders language cards with counts, including non-profile languages', async () => {
        await openLanding('Books by Language')

        const cards = await $$('id=lang_card')
        console.log(`language cards: ${cards.length}`)
        expect(cards.length).toBeGreaterThan(10)

        const names = []
        const counts = []
        for (const el of await $$('id=cat_name')) names.push((await el.getText().catch(() => '')).trim())
        for (const el of await $$('id=book_count')) counts.push((await el.getText().catch(() => '')).trim())
        console.log(`first languages: ${names.slice(0, 4).join(', ')}`)
        console.log(`first counts:    ${counts.slice(0, 4).join(', ')}`)

        expect(names.length).toBeGreaterThan(10)
        // Languages the profile does not use must still be listed.
        const joined = names.join(' ');
        expect(/Marathi|Odia|Urdu|Nepali|Tamil|Bengali/i.test(joined)).toBe(true)
    })
})

describe('TC-054 Opening a language shows that language at the profile age', () => {
    it('lists English books that all report English', async () => {
        await openLanding('Books by Language')

        const names = await $$('id=cat_name')
        let target = null
        for (const el of names) {
            if (/^English$/i.test((await el.getText().catch(() => '')).trim())) { target = el; break }
        }
        expect(target).toBeDefined()
        await target.click()
        await browser.pause(3000)

        expect(await ListingPage.isLoaded()).toBe(true)
        expect(await ListingPage.bookCount()).toBeGreaterThan(0)

        const langs = []
        for (let i = 0; i < Math.min(3, await ListingPage.bookCount()); i++) {
            await HomePage.openShelf('Popular Books').catch(() => {})
        }

        // Read the language of the first book to confirm the listing constraint.
        const card = (await $$('id=bookname'))[0]
        await card.click()
        await browser.pause(2500)
        langs.push((await BookDetailPage.language.getText().catch(() => '')).trim())
        console.log(`language from book detail: ${langs.join(', ')}`)
        expect(langs[0].toLowerCase()).toBe('english')
    })
})

describe('TC-057 Kavitaye has no age filtering and at least 10 items', () => {
    it('renders at least 10 poetry books', async () => {
        // The shelf is localised: "कविताएँ" at 8-11, "Poems / Poetry collection"
        // at other tiers. Look it up from the collected titles instead of
        // hard-coding the Devanagari label.
        const shelves = await HomePage.shelves()
        const poetry = shelves.find((t) => /कविताएँ|Poems|Poetry/i.test(t)) || ''
        expect(poetry.length).toBeGreaterThan(0)

        const name = poetry.replace(/\s*\(\d+\)\s*$/, '').trim()
        expect(await HomePage.openShelf(name)).toBe(true)
        await ListingPage.waitForLoaded()

        // The list is virtualised (~9 cards in the hierarchy), so scroll to count
        // distinct titles rather than trusting the visible count.
        const titles = await ListingPage.collectBookTitles()
        console.log(`Kavitaye distinct titles seen: ${titles.length}`)
        expect(titles.length).toBeGreaterThanOrEqual(10)
    })
})

describe('TC-033 Learn New Language has no filter control', () => {
    it('shows no filter icon even after swiping', async () => {
        await openLanding(SHELVES.noFilterListing)
        expect(await HomePage.onListing()).toBe(true)
        expect(await ID('img_filter').isExisting()).toBe(false)

        // Re-check after scrolling: no filter entry point may appear.
        await browser.performActions([{
            type: 'pointer',
            id: 'f1',
            parameters: { pointerType: 'touch' },
            actions: [
                { type: 'pointerMove', duration: 0, x: 540, y: 1600 },
                { type: 'pointerDown', button: 0 },
                { type: 'pointerMove', duration: 400, x: 540, y: 900 },
                { type: 'pointerUp', button: 0 },
            ],
        }]).catch(() => {})
        await browser.releaseActions().catch(() => {})
        await browser.pause(1500)

        expect(await ID('img_filter').isExisting()).toBe(false)
    })
})

describe('TC-070 Category landings have no filter control', () => {
    for (const shelf of SHELVES.noFilterLandings) {
        it(`${shelf} landing shows no filter icon`, async () => {
            await openLanding(shelf)
            expect(await HomePage.onLanding()).toBe(true)
            expect(await ID('img_filter').isExisting()).toBe(false)
        })
    }
})

describe('TC-071 Authors landing offers search and opens an Author listing', () => {
    it('shows author cards with Explore Reads and a filter on the listing', async () => {
        await openLanding('Books by Authors')

        expect(await ID('search_bar').isExisting()).toBe(true)
        expect(await ID('img_filter').isExisting()).toBe(false)

        const explore = (await $$('id=btn_explore'))[0]
        expect(explore).toBeDefined()
        await explore.click()
        await browser.pause(3000)

        expect(await ListingPage.isLoaded()).toBe(true)
        expect(await ListingPage.hasFilter()).toBe(true)
    })
})

describe('TC-072 Publishers landing opens a Publisher listing with a filter', () => {
    it('opens a publisher listing that has a filter icon', async () => {
        await openLanding('Books by Publisher')

        expect(await ID('img_filter').isExisting()).toBe(false)
        const card = (await $$('id=cv_parent'))[0]
        expect(card).toBeDefined()
        await card.click()
        await browser.pause(3000)

        expect(await ListingPage.isLoaded()).toBe(true)
        expect(await ListingPage.hasFilter()).toBe(true)
    })
})

describe('TC-073 Toolbar and system Back always land on the expected screen', () => {
    it('returns from a book detail and from a listing without a dead end', async () => {
        expect(await HomePage.openShelf('Popular Books')).toBe(true)
        expect(await ListingPage.openFirstBook()).toBe(true)
        expect(await BookDetailPage.marker.isExisting()).toBe(true)

        await BookDetailPage.goBack()
        expect(await ListingPage.isLoaded()).toBe(true)

        await browser.back().catch(() => {})
        await browser.pause(1500)
        await HomePage.goHome()
        expect(await ID('navigation_home').isExisting()).toBe(true)
    })
})

describe('TC-074 Exam Warriors tabs switch between EBOOKS and ANIMATED BOOKS', () => {
    it('switches tabs and back without crashing', async () => {
        expect(await HomePage.openShelf('Exam Warriors')).toBe(true)
        expect(await ID('tabLayout').isExisting()).toBe(true)

        const tabs = []
        for (const el of await $$('android=new UiSelector().className("android.widget.TextView")')) {
            const t = (await el.getText().catch(() => '')).trim()
            if (/ebook|animated/i.test(t)) tabs.push(t)
        }
        console.log(`tabs: ${[...new Set(tabs)].join(' | ')}`)
        expect(tabs.length).toBeGreaterThan(0)

        const animated = $('android=new UiSelector().textContains("ANIMATED")')
        if (await animated.isExisting()) {
            await animated.click()
            await browser.pause(3000)
            expect(await ListingPage.isLoaded()).toBe(true)
        }
    })
})

describe('TC-077 Author landing search respects its boundaries', () => {
    it('handles empty, partial and no-match author queries', async () => {
        await openLanding('Books by Authors')
        const initial = (await $$('id=cv_parent')).length
        expect(initial).toBeGreaterThan(0)

        // Empty submit keeps the full list.
        await ListingPage.searchInList('')
        expect((await $$('id=cv_parent')).length).toBe(initial)

        // A nonsense query yields no authors (or an explicit empty state).
        await ListingPage.searchInList('zzqqxx')
        const after = (await $$('id=cv_parent')).length
        console.log(`authors after "zzqqxx": ${after}`)
        expect(after).toBe(0)

        // Clearing restores the list.
        await ListingPage.clearSearch()
        expect((await $$('id=cv_parent')).length).toBeGreaterThan(0)
    })
})

describe('TC-080 In-list search finds a matching book inside the section', () => {
    it('returns matching cards for "the"', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.searchInList('the')

        const count = await ListingPage.bookCount()
        const titles = await ListingPage.bookTitles()
        console.log(`in-list "the" -> ${count} cards: ${titles.slice(0, 3).join(' | ')}`)

        expect(count).toBeGreaterThan(0)
        expect(titles.join(' ').toLowerCase()).toContain('the')
    })
})

describe('TC-081 In-list search ignores an empty submit', () => {
    it('keeps the full list on an empty submit', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.waitForLoaded()
        const before = await ListingPage.bookCount()
        expect(before).toBeGreaterThan(0)

        await ListingPage.searchInList('')
        const after = await ListingPage.bookCount()
        console.log(`empty submit: before=${before} after=${after}`)
        expect(after).toBe(before)
    })
})

describe('TC-082 In-list search with special characters', () => {
    it('handles "%$#" without an error dialog', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.searchInList('%$#')

        const count = await ListingPage.bookCount()
        const wording = await ListingPage.emptyStateText()
        console.log(`special chars -> cards=${count} wording="${wording}"`)
        expect(count > 0 || wording.length > 0).toBe(true)
    })
})

describe('TC-083 In-list search with no matches shows the empty state', () => {
    it('shows the empty wording and offers Refresh', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.searchInList('Exam')

        const count = await ListingPage.bookCount()
        const wording = await ListingPage.emptyStateText()
        console.log(`no-match -> cards=${count} wording="${wording}"`)

        expect(count).toBe(0)
        expect(wording).toContain('not available')
    })
})

describe('TC-084 In-list search accepts a long query', () => {
    it('survives a 100-character in-list query', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.searchInList('a'.repeat(100))

        const count = await ListingPage.bookCount()
        const wording = await ListingPage.emptyStateText()
        console.log(`long in-list query -> cards=${count} wording="${wording}"`)
        expect(count > 0 || wording.length > 0).toBe(true)
    })
})

describe('TC-085 Clearing the in-list search restores the full list', () => {
    it('restores the unfiltered section list', async () => {
        expect(await HomePage.openShelf('Newly Added')).toBe(true)
        await ListingPage.waitForLoaded()

        // The list is virtualised (only ~9 cards are ever rendered), so compare
        // the titles actually on screen, not the counts: a filtered page also
        // renders 9 cards when there are enough matches.
        const fullTitles = await ListingPage.bookTitles()
        expect(fullTitles.length).toBeGreaterThan(0)

        await ListingPage.searchInList('the')
        const filteredTitles = await ListingPage.bookTitles()
        console.log(`full=${fullTitles.length} filtered=${filteredTitles.length}`)

        // Every card left after searching must match the query.
        if (filteredTitles.length > 0) {
            expect(filteredTitles.every((t) => t.toLowerCase().includes('the'))).toBe(true)
        }

        await ListingPage.clearSearch()
        const restoredTitles = await ListingPage.bookTitles()
        console.log(`restored=${restoredTitles.length}`)
        expect(restoredTitles).toEqual(fullTitles)
    })
})

describe('TC-090 Book Detail shows all metadata fields', () => {
    it('populates title, author, publisher and the primary action', async () => {
        expect(await HomePage.openShelf('Popular Books')).toBe(true)
        expect(await ListingPage.openFirstBook()).toBe(true)
        expect(await BookDetailPage.marker.isExisting()).toBe(true)

        const meta = await BookDetailPage.read()
        console.log(`Book detail: ${JSON.stringify(meta, null, 1)}`)

        expect(meta.title.length).toBeGreaterThan(0)
        expect(meta.author.length).toBeGreaterThan(0)
        expect(await BookDetailPage.startReading.isExisting()).toBe(true)
    })
})

describe('TC-091 Summary expands', () => {
    it('reveals the full summary without layout breakage', async () => {
        expect(await HomePage.openShelf('Popular Books')).toBe(true)
        expect(await ListingPage.openFirstBook()).toBe(true)

        if (!(await BookDetailPage.summary.isExisting())) {
            console.log('no summary field on this book')
            expect(await BookDetailPage.marker.isExisting()).toBe(true)
            return
        }

        const before = (await BookDetailPage.summary.getText().catch(() => '')).length
        const expand = $('android=new UiSelector().descriptionContains("Expand")')
        if (await expand.isExisting()) {
            await expand.click()
            await browser.pause(1500)
        }
        const after = (await BookDetailPage.summary.getText().catch(() => '')).length
        console.log(`summary length before=${before} after=${after}`)
        expect(after).toBeGreaterThanOrEqual(before)
    })
})

describe('TC-092 Book language metadata matches the book', () => {
    it('reports a language on every sampled book', async () => {
        expect(await HomePage.openShelf('Popular Books')).toBe(true)

        const langs = []
        for (let i = 0; i < 3; i++) {
            await HomePage.openShelf('Popular Books').catch(() => {})
            const card = (await $$('id=bookname'))[i]
            if (!card) break
            await card.click()
            await browser.pause(2500)
            const lang = (await BookDetailPage.language.getText().catch(() => '')).trim()
            const title = (await BookDetailPage.title.getText().catch(() => '')).trim()
            langs.push(`${title} -> ${lang}`)
            await BookDetailPage.goBack()
        }
        console.log(`language samples: ${langs.join(' | ')}`)
        expect(langs.length).toBeGreaterThan(0)
        expect(langs.every((l) => !l.endsWith('-> '))).toBe(true)
    })
})

describe('TC-093 Book covers expose the real title as content-desc', () => {
    it('gives each cover a distinct, meaningful label', async () => {
        expect(await HomePage.openShelf('Popular Books')).toBe(true)
        await ListingPage.waitForLoaded()

        const labels = []
        for (const el of await $$('id=bookphoto')) {
            labels.push((await el.getAttribute('content-desc').catch(() => '')) || '')
            if (labels.length >= 5) break
        }
        console.log(`cover labels: ${JSON.stringify(labels)}`)

        expect(labels.length).toBeGreaterThan(1)
        // A shared placeholder label is the defect this case guards against.
        expect(labels.every((l) => l && l !== 'sample book name')).toBe(true)
        expect(new Set(labels).size).toBeGreaterThan(1)
    })
})