const BasePage = require('./base.page')
const { clearBlockingOverlays } = require('../helpers/popups')
const { scrollDown } = require('../helpers/gestures')

/**
 * Any book listing: section View All, category listing (language/genre/age),
 * author/publisher listing, and in-list search results.
 *
 * All of these share the same ids, verified on device 2026-12-17:
 *   search_bar, bookname, authorname, click_button, bookphoto, recyclerview,
 *   img_filter (listings only), toolbar.
 * Category LANDINGS are different (lang_card / mainCard / item_text) and are
 * handled in home.page.js, because they have no bookname rows.
 */
class ListingPage extends BasePage {
    get marker () { return $('id=toolbar') }
    get searchBar () { return $('id=search_bar') }
    get bookNames () { return $$('id=bookname') }
    get authorNames () { return $$('id=authorname') }
    get covers () { return $$('id=bookphoto') }
    get filterIcon () { return $('id=img_filter') }
    get cards () { return $$('id=click_button') }
    get refresh () { return $('android=new UiSelector().description("Refresh")') }
    get back () { return $('android=new UiSelector().descriptionContains("Navigate up")') }

    async isLoaded () {
        return this.marker.isExisting()
    }

    async waitForLoaded (timeout = 30000) {
        await this.marker.waitForDisplayed({ timeout })
        await clearBlockingOverlays()
        return this
    }

    async bookTitles () {
        const names = []
        for (const el of await this.bookNames) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) names.push(t)
        }
        return names
    }

    async bookCount () {
        return (await this.bookNames).length
    }

    /**
     * Collect every distinct book title in the list, scrolling to load more.
     *
     * The list is virtualised: only ~9 cards are ever in the hierarchy, so a
     * plain count can never exceed 9 even when the section holds hundreds.
     */
    async collectBookTitles (maxSwipes = 8) {
        const seen = new Set()
        const read = async () => {
            for (const el of await this.bookNames) {
                const t = (await el.getText().catch(() => '')).trim()
                if (t) seen.add(t)
            }
        }

        await read()
        let stalled = 0
        for (let i = 0; i < maxSwipes && stalled < 2; i++) {
            const before = seen.size
            await scrollDown()
            await read()
            stalled = seen.size === before ? stalled + 1 : 0
        }
        return [...seen]
    }

    async hasFilter () {
        return this.filterIcon.isExisting()
    }

    /** Empty state used by these listings (confirmed in the exploration report). */
    async emptyStateText () {
        const src = await driver.getPageSource().catch(() => '')
        if (/Books are not available/i.test(src)) return 'Books are not available!'
        const m = /Currently, book are not available[^<"]*/i.exec(src)
        if (m) return m[0]
        const n = /No [Rr]esults?[^<"]*/.exec(src)
        if (n) return n[0]
        const notAvail = /not available[^<"]*/i.exec(src)
        return notAvail ? notAvail[0] : ''
    }

    async isEmpty () {
        return (await this.bookCount()) === 0 && (await this.emptyStateText()) !== ''
    }

    /** Clear a text field for real: clearValue() alone left the old query behind. */
    async clearField (element) {
        await element.click()
        await browser.pause(300)
        await element.clearValue().catch(() => {})
        let value = (await element.getText().catch(() => '')).trim()
        for (let i = 0; i < value.length + 2 && value.length > 0; i++) {
            await browser.pressKeyCode(67)
            value = (await element.getText().catch(() => '')).trim()
        }
    }

    /** Submit the in-list query. ENTER first, then the search button if that did not take. */
    async submitSearch () {
        await browser.pressKeyCode(66)
        await browser.pause(2500)

        // Some builds only respond to the explicit search button.
        const button = $('id=click_button')
        if (await button.isExisting()) {
            await button.click().catch(() => {})
            await browser.pause(2000)
        }
    }

    /** Type into the in-list search field and submit, then verify it took effect. */
    async searchInList (query) {
        await clearBlockingOverlays()
        await this.searchBar.waitForDisplayed({ timeout: 20000 })
        await this.searchBar.click()
        await browser.pause(800)

        for (const el of await $$('android=new UiSelector().className("android.widget.EditText")')) {
            await this.clearField(el)
            if (query) await el.setValue(query)
            break
        }
        if (await driver.isKeyboardShown().catch(() => false)) {
            await browser.hideKeyboard().catch(() => {})
        }

        await this.submitSearch()

        // A query that produced the unfiltered list means the submit did not land.
        if (query) {
            const titles = await this.bookTitles()
            const filtered = titles.length === 0 ||
                titles.every((t) => t.toLowerCase().includes(query.toLowerCase()))
            if (!filtered) {
                await this.searchBar.click()
                await browser.pause(600)
                await this.submitSearch()
            }
        }
        await browser.pause(1000)
        return this
    }

    /** Clear the in-list query and resubmit (TC-085). */
    async clearSearch () {
        return this.searchInList('')
    }

    async openFirstBook () {
        const card = (await this.cards)[0] || (await this.bookNames)[0]
        if (!card) return false
        const loc = await card.getLocation()
        const size = await card.getSize()
        await this.tapElement({ getLocation: async () => loc, getSize: async () => size, waitForDisplayed: async () => true })
        await browser.pause(2500)
        return true
    }

    async goBack () {
        if (await this.back.isExisting()) {
            await this.back.click().catch(() => {})
        } else {
            await browser.back().catch(() => {})
        }
        await browser.pause(1500)
        return this
    }
}

module.exports = new ListingPage()