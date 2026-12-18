const { clearBlockingOverlays } = require('../helpers/popups')

/**
 * Filter sheet shared by the book listings.
 *
 * Locator notes from exploration_report.md:
 * - The filter icon is id/img_filter. On Author/Publisher listings its
 *   content-desc is the wrong word "audio", so select by id, never by label.
 * - Options carry id/cbOption + id/tvOption in the same row and the list
 *   reorders after a selection, so options are matched by label text, not index.
 * - "Reset All" is id/btnCancel (misleading id; it is not a Cancel).
 */
class FilterSheet {
    get filterIcon () { return $('id=img_filter') }
    get header () { return $('id=tvFilterHeaderLeft') }
    get categories () { return $$('id=tvCategoryName') }
    get applyButton () { return $('id=btnApply') }
    get resetAllButton () { return $('id=btnCancel') }
    get searchBar () { return $('id=search_bar') }

    /** Tap "Reset All". An element, not a method, so it needs its own name. */
    async resetAll () {
        await this.resetAllButton.waitForDisplayed({ timeout: 15000 })
        await this.resetAllButton.click()
        await browser.pause(1500)
    }

    async open () {
        await clearBlockingOverlays()
        await this.filterIcon.waitForDisplayed({ timeout: 20000 })
        await this.filterIcon.click()
        await this.header.waitForDisplayed({ timeout: 15000 })
        await browser.pause(800)
    }

    async isOpen () { return this.header.isExisting() }

    get selectedCounts () { return $$('id=tvSelectedCount') }
    get selectAllBox () { return $('id=cbSelectAll') }
    get bookTypeCategory () { return $('id=tvCategoryName') }

    /** Category name -> its selected-count text, as rendered. */
    async countMap () {
        const names = await this.categoryNames()
        const counts = []
        for (const el of await this.selectedCounts) {
            counts.push((await el.getText().catch(() => '')).trim())
        }
        return Object.fromEntries(names.map((n, i) => [n, counts[i] ?? '']))
    }

    /** Tap Select All inside the currently expanded category (TC-027). */
    async selectAll () {
        if (!(await this.selectAllBox.isExisting())) return false
        await this.selectAllBox.click()
        await browser.pause(1200)
        return true
    }

    /** True when a category whose label matches `name` is offered. */
    async hasCategory (name) {
        const names = (await this.categoryNames()).join(' ').toLowerCase()
        return names.includes(name.toLowerCase())
    }

    async categoryNames () {
        const names = []
        for (const el of await this.categories) {
            const name = (await el.getText().catch(() => '')).trim()
            if (name) names.push(name)
        }
        return names
    }

    /** Open one category row by its visible name (Age Group, Languages, Genres). */
    async expandCategory (name) {
        for (const el of await this.categories) {
            if ((await el.getText()).trim().toLowerCase().includes(name.toLowerCase())) {
                await el.click()
                await browser.pause(900)
                return true
            }
        }
        return false
    }

    /**
     * Options are repeated ids, so match on the visible label.
     *
     * textContains, not text(): this app renders option labels with a trailing
     * space ("8 to 11 Years "), and an exact match silently returns nothing -
     * which made a correct label look like a missing preset.
     */
    optionCheckbox (label) {
        return $(`android=new UiSelector().resourceId("national.digital.library:id/tvOption").textContains("${label}")`)
    }

    async optionExists (label) {
        return this.optionCheckbox(label).isExisting()
    }

    async selectOption (label) {
        const el = this.optionCheckbox(label)
        await el.waitForDisplayed({ timeout: 10000 })
        await el.click()
        await browser.pause(600)
    }

    /**
     * Labels of the options that are ACTUALLY checked right now.
     *
     * "Option exists" is not "option is preselected" - assuming that made a
     * failed preset look like a missing option. checked lives on id/cbOption and
     * the label on id/tvOption, so they are paired by row position.
     */
    async checkedOptions () {
        const labels = []
        for (const el of await $$('id=tvOption')) {
            const text = (await el.getText().catch(() => '')).trim()
            const loc = await el.getLocation().catch(() => null)
            if (text && loc) labels.push({ text, y: loc.y })
        }

        const checked = []
        for (const box of await $$('id=cbOption')) {
            const loc = await box.getLocation().catch(() => null)
            if (!loc) continue
            if ((await box.getAttribute('checked').catch(() => '')) !== 'true') continue

            let nearest = null
            for (const label of labels) {
                if (!nearest || Math.abs(label.y - loc.y) < Math.abs(nearest.y - loc.y)) nearest = label
            }
            if (nearest && Math.abs(nearest.y - loc.y) < 40) checked.push(nearest.text)
        }
        return checked
    }

    async apply () {
        await this.applyButton.click()
        await browser.pause(2500)
    }

    async close () {
        if (await this.isOpen()) await browser.back().catch(() => {})
        await browser.pause(800)
    }
}

module.exports = new FilterSheet()
