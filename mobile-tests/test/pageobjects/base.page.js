const { clearBlockingOverlays } = require('../helpers/popups')
const { tapNative, collectShelfTitles } = require('../helpers/gestures')

/**
 * Shared behaviour for every screen object.
 *
 * Two rules that were learned the hard way on this app:
 * 1. Overlays ("Your Selected Book Languages", notification alert, runtime
 *    permission) must be cleared before any tap, and they can appear late.
 * 2. Element `.click()` is unreliable on several TextViews here; the native
 *    UiAutomator click is the dependable path.
 */
class BasePage {
    /** Override in subclasses with the id that proves the screen is loaded. */
    get marker () { return null }

    async isLoaded () {
        if (!this.marker) return true
        return this.marker.isExisting()
    }

    async waitForLoaded (timeout = 30000) {
        if (!this.marker) return this
        await this.marker.waitForDisplayed({ timeout })
        await clearBlockingOverlays()
        return this
    }

    /** Clear overlays, wait for the element, then tap it natively. */
    async tapElement (element) {
        await clearBlockingOverlays()
        await element.waitForDisplayed({ timeout: 20000 })
        const loc = await element.getLocation()
        const size = await element.getSize()
        await tapNative(loc.x + size.width / 2, loc.y + size.height / 2)
        return this
    }

    /** Read a text field, trimmed, with '' when absent (never throws). */
    async text (element) {
        return (await element.getText().catch(() => '')).trim()
    }

    /** Go back one screen; tolerant of a missing toolbar. */
    async back () {
        await browser.back().catch(() => {})
        await browser.pause(1000)
        return this
    }

    /** Shelf titles on the current screen, read live (counts drift server-side). */
    async shelfTitles () {
        await clearBlockingOverlays()
        return collectShelfTitles()
    }
}

module.exports = BasePage
