const BasePage = require('./base.page')

/** Snapshots (events) list and gallery detail. Ids from the exploration report. */
class SnapshotsPage extends BasePage {
    get yearHeader () { return $('id=tvYearHeader') }
    get cards () { return $$('id=cardView') }
    get eventNames () { return $$('id=tvEventName') }
    get locations () { return $$('id=location') }
    get dates () { return $$('id=eventDate') }
    get gallery () { return $('id=imageRecyclerView') }
    get galleryImages () { return $$('android=new UiSelector().description("Gallery image")') }
    get back () { return $('android=new UiSelector().descriptionContains("Navigate up")') }

    /** Wait for the list; the tab shows a "Fetching Data..." state first. */
    async waitForLoaded (timeout = 45000) {
        const deadline = Date.now() + timeout
        while (Date.now() < deadline) {
            if ((await this.cards).length > 0) return this
            await browser.pause(1500)
        }
        return this
    }

    async eventCount () {
        return (await this.cards).length
    }

    async firstEvent () {
        const names = this.eventNames
        const list = await names
        return list.length ? (await list[0].getText().catch(() => '')).trim() : ''
    }

    async openFirstEvent () {
        const card = (await this.cards)[0]
        if (!card) return false
        await card.click()
        await browser.pause(3000)
        return true
    }

    async galleryImageLabels () {
        const out = []
        for (const el of await this.galleryImages) {
            out.push((await el.getAttribute('content-desc').catch(() => '')) || '')
        }
        return out
    }

    async goBack () {
        if (await this.back.isExisting()) {
            await this.back.click().catch(() => {})
        } else {
            await browser.back().catch(() => {})
        }
        await browser.pause(2000)
        return this
    }
}

module.exports = new SnapshotsPage()