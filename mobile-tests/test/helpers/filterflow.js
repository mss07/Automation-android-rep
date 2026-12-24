/**
 * Shared steps for the filter specs.
 *
 * The filter sheet cases are split across two spec files so neither session runs
 * long enough to be killed by the emulator's UiAutomator instrumentation crash
 * (observed: "instrumentation process is not running" after ~8 minutes).
 */
const FilterSheet = require('../pageobjects/filtersheet.page')
const HomePage = require('../pageobjects/home.page')

/** Open a section listing, then its filter sheet. Asserts it really opened. */
async function openFilter (shelf = 'Popular Books') {
    const atHome = await HomePage.goHome()
    const opened = await HomePage.openShelf(shelf)
    if (!opened) {
        // Log where we actually are: "could not open" is otherwise undiagnosable.
        const src = await driver.getPageSource().catch(() => '')
        const markers = ['search_bar', 'toolbar', 'navigation_home', 'img_filter', 'bookname']
            .filter((id) => src.includes(`:id/${id}`))
        throw new Error(`Could not open the "${shelf}" listing (atHome=${atHome}, visible=${markers.join(',')})`)
    }
    await FilterSheet.open()
    return FilterSheet
}

/** Tap the first card tile on a landing, whichever id that landing uses. */
async function openFirstTile () {
    const selectors = ['mainCard', 'cat_card', 'item_text', 'lang_card', 'cv_parent']
    for (const id of selectors) {
        const els = await $$(`id=${id}`)
        if (els.length) {
            await els[0].click()
            await browser.pause(3000)
            return true
        }
    }
    return false
}

/** Close the sheet and return Home, tolerating a screen that is already gone. */
async function resetFilters () {
    await FilterSheet.close().catch(() => {})
    await HomePage.goHome().catch(() => {})
}

module.exports = { openFilter, openFirstTile, resetFilters }