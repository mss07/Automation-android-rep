const BasePage = require('./base.page')

/** Meri Pustake (saved books). Ids from the exploration report. */
class MeriPustakePage extends BasePage {
    get marker () { return $('id=cv_main') }
    get searchBar () { return $('id=search_bar') }
    get bookNames () { return $$('id=bookname') }
    get authorNames () { return $$('id=authorname') }
    get percents () { return $$('id=tv_percent') }
    get cards () { return $$('id=cv_main') }

    async waitForLoaded (timeout = 30000) {
        // An empty library has no cards, so the search bar is the real marker.
        await this.searchBar.waitForDisplayed({ timeout })
        await browser.pause(1500)
        return this
    }

    async bookTitles () {
        const out = []
        for (const el of await this.bookNames) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) out.push(t)
        }
        return out
    }

    async progressValues () {
        const out = []
        for (const el of await this.percents) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) out.push(t)
        }
        return out
    }

    async search (query) {
        await this.searchBar.click()
        await browser.pause(800)
        for (const el of await $$('android=new UiSelector().className("android.widget.EditText")')) {
            await el.clearValue().catch(() => {})
            if (query) await el.setValue(query)
            break
        }
        if (await driver.isKeyboardShown().catch(() => false)) {
            await browser.hideKeyboard().catch(() => {})
        }
        await browser.pressKeyCode(66)
        await browser.pause(3000)
        return this
    }
}

module.exports = new MeriPustakePage()