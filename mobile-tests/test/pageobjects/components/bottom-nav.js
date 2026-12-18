const { clearBlockingOverlays } = require('../../helpers/popups')

/**
 * Bottom navigation bar shared by all main tabs.
 *
 * Tab ids verified on device 2026-12-17. The bar does NOT exist on detail or
 * listing screens, so callers must be on a main tab before using it.
 */
class BottomNav {
    get home () { return $('id=navigation_home') }
    get library () { return $('id=navigation_library') }
    get snapshots () { return $('id=navigation_my_gallery') }
    get rewards () { return $('id=navigation_my_rewards') }
    get profile () { return $('id=navigation_profile') }

    get isVisible () { return this.home }

    tab (name) {
        const tabs = {
            Home: this.home,
            'Meri Pustake': this.library,
            Snapshots: this.snapshots,
            Rewards: this.rewards,
            Profile: this.profile,
        }
        const tab = tabs[name]
        if (!tab) throw new Error(`Unknown tab "${name}". Known: ${Object.keys(tabs).join(', ')}`)
        return tab
    }

    async open (name) {
        // Overlays cover the nav bar and swallow the tap.
        await clearBlockingOverlays()
        const tab = this.tab(name)
        await tab.waitForDisplayed({ timeout: 20000 })
        await tab.click()
        await browser.pause(1500)
        await clearBlockingOverlays()
        return this
    }
}

module.exports = new BottomNav()
