/**
 * Every blocking overlay this app throws at you, in one place.
 *
 * Three distinct things can cover the UI:
 * 1. "Your Selected Book Languages" - an in-app ImageView dialog that blocks
 *    taps but is often absent from the text hierarchy.
 * 2. "Notification Permission Required" - in-app alert, Cancel = button2.
 * 3. Android runtime permission dialog - must never be granted.
 */
const { clearBlockingOverlays, dismissSystemPermission, dismissLanguagePopup, dismissAppNotice } =
    require('../../helpers/popups')

class OverlayHost {
    async clear () {
        return clearBlockingOverlays()
    }

    async dismissSystemPermission () { return dismissSystemPermission() }
    async dismissLanguagePopup () { return dismissLanguagePopup() }
    async dismissAppNotice () { return dismissAppNotice() }

    /** True when something is currently covering the screen. */
    async isBlocking () {
        const src = await driver.getPageSource().catch(() => '')
        return src.includes('imageViewCross') ||
            src.includes('Notification Permission Required') ||
            src.includes('permission_deny_button')
    }

    /** Clear repeatedly until nothing is covering the UI. */
    async clearAll (attempts = 3) {
        for (let i = 0; i < attempts; i++) {
            const cleared = await clearBlockingOverlays()
            const stillBlocking = await this.isBlocking()
            if (!stillBlocking) return cleared
            await browser.pause(800)
        }
        return { cleared: true, remaining: true }
    }
}

module.exports = new OverlayHost()
