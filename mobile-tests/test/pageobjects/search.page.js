const BasePage = require('./base.page')
const { clearBlockingOverlays } = require('../helpers/popups')

/** Global search reachable from the Home search bar (TC-010 ... TC-018). */
class SearchPage extends BasePage {
    get marker () { return $('id=search_bar') }
    get homeSearchBar () { return $('id=search_bar') }
    get field () { return $('android=new UiSelector().className("android.widget.EditText")') }
    get back () { return $('android=new UiSelector().descriptionContains("Back")') }
    get bookNames () { return $$('id=bookname') }
    get authorNames () { return $$('id=authorname') }
    get filterIcon () { return $('id=img_filter') }

    /**
     * Clear a text field for real.
     * clearValue() alone left the previous query behind, which made an "empty"
     * search return the previous results (9 stale cards).
     */
    async clearField (element) {
        await element.click()
        await browser.pause(300)
        await element.clearValue().catch(() => {})
        let value = (await element.getText().catch(() => '')).trim()
        for (let i = 0; i < value.length + 2 && value.length > 0; i++) {
            await browser.pressKeyCode(67) // DEL
            value = (await element.getText().catch(() => '')).trim()
        }
    }

    /** Open the search screen from Home and type a query. */
    async search (query) {
        await clearBlockingOverlays()
        await this.homeSearchBar.waitForDisplayed({ timeout: 20000 })
        await this.homeSearchBar.click()
        await browser.pause(1500)

        await this.field.waitForDisplayed({ timeout: 20000 })
        await this.clearField(this.field)
        if (query) await this.field.setValue(query)

        if (await driver.isKeyboardShown().catch(() => false)) {
            await browser.hideKeyboard().catch(() => {})
        }
        await browser.pressKeyCode(66) // ENTER
        await browser.pause(3500)
        return this
    }

    async queryValue () {
        return (await this.field.getText().catch(() => '')).trim()
    }

    async resultCount () {
        return (await this.bookNames).length
    }

    async resultTexts () {
        const out = []
        for (const el of await this.bookNames) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) out.push(t)
        }
        return out
    }

    /** Any explicit "no results" wording currently on screen. */
    async noResultText () {
        const src = await driver.getPageSource().catch(() => '')
        const patterns = [
            /No [Rr]esults?[^<"]*/,
            /Books are not available!?/,
            /Currently, book are not available[^<"]*/,
            /Enter at least 3 characters[^<"]*/i,
        ]
        for (const re of patterns) {
            const m = re.exec(src)
            if (m) return m[0]
        }
        return ''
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

module.exports = new SearchPage()