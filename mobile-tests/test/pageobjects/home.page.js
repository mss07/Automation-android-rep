const BasePage = require('./base.page')
const { waitForHome, clearBlockingOverlays } = require('../helpers/popups')
const { collectShelfTitles, shelfName, scrollDown, scrollToTop, tapAt } = require('../helpers/gestures')

class HomePage extends BasePage {
    // Home is NOT simply "has search_bar": listing screens have one too (verified
    // by probe). Home is the screen with a search bar and no sub-screen toolbar.
    get marker () { return $('id=search_bar') }
    get toolbar () { return $('id=toolbar') }
    get searchBar () { return $('id=search_bar') }
    get viewMore () { return $$('id=view_more') }
    get greeting () { return $('id=app_name_tv_1') }

    /** True when the app is actually on the Home tab (not a listing/landing). */
    async isHome () {
        return (await this.marker.isExisting()) && !(await this.toolbar.isExisting())
    }

    /**
     * True when a sub-screen (listing or landing) is open.
     *
     * Verified by probe 2026-12-17: Home has topbar/app_name_tv_1/navigation_home
     * but no `toolbar`; every landing and listing has `toolbar`. `search_bar` is
     * NOT usable here - section landings have none.
     */
    async onListing () {
        return $('id=toolbar').isExisting()
    }

    /** True when the open sub-screen is a category landing (cards, no book rows). */
    async onLanding () {
        if (!(await this.onListing())) return false
        // Card ids differ per landing: lang_card, mainCard/tv_cat_name, item_text.
        const cardSelectors = ['lang_card', 'cat_card', 'item_text', 'mainCard', 'tv_cat_name']
        let cards = 0
        for (const id of cardSelectors) cards += (await $$(`id=${id}`)).length
        return cards > 0 && (await $$('id=bookname')).length === 0
    }

    async waitForLoaded () {
        await waitForHome()
        return this
    }

    /** All shelf titles on Home, counts included, read live (TC-002/TC-184). */
    async shelves () {
        await clearBlockingOverlays()
        return collectShelfTitles()
    }

    /**
     * Open the "View All" of the shelf whose title contains `name`.
     *
     * Coordinates are read BEFORE tapping: after a successful click the element
     * is gone and any later handle call throws.
     */
    async openShelf (name) {
        await clearBlockingOverlays()
        await scrollToTop()

        for (let i = 0; i < 14; i++) {
            for (const title of await $$('id=title')) {
                if (!(await title.isDisplayed().catch(() => false))) continue
                if (!shelfName(await title.getText().catch(() => '')).includes(name)) continue

                const anchor = await title.getLocation().catch(() => null)
                if (!anchor) continue

                for (const vm of await $$('id=view_more')) {
                    if (!(await vm.isDisplayed().catch(() => false))) continue
                    const at = await vm.getLocation().catch(() => null)
                    if (!at || at.y < anchor.y - 10 || at.y - anchor.y >= 250) continue

                    const size = await vm.getSize().catch(() => ({ width: 120, height: 40 }))
                    const centre = { x: at.x + size.width / 2, y: at.y + size.height / 2 }

                    await vm.click().catch(() => {})
                    await browser.pause(2500)
                    if (await this.onListing()) return true

                    await tapAt(centre.x, centre.y)
                    await browser.pause(2500)
                    if (await this.onListing()) return true
                }
            }
            await scrollDown()
        }
        return false
    }

    /**
     * Navigate back to Home reliably.
     *
     * `app_name_tv_1` is NOT a Home marker - it is the top-bar title on every
     * main tab ("Rewards", "Profile", ...). Home is identified by search_bar
     * plus the Home tab.
     *
     * Order: use the bottom nav when it exists (main tabs), otherwise back out of
     * listing/detail screens (which have no nav bar), and relaunch as a last
     * resort so a failed test can never strand the next one.
     */
    async goHome (maxBacks = 8) {
        const BottomNav = require('./components/bottom-nav')
        const config = require('../config')

        for (let i = 0; i < maxBacks; i++) {
            await clearBlockingOverlays()
            if (await this.isHome()) return true

            // From a main tab the nav bar is the reliable route.
            if (await BottomNav.home.isExisting()) {
                await BottomNav.open('Home')
                await browser.pause(1000)
                if (await this.isHome()) return true
            }

            // Otherwise we are on a listing/detail screen with no nav bar.
            await browser.back().catch(() => {})
            await browser.pause(1000)
        }

        // Last resort: relaunch. activateApp takes ONLY the package id - passing an
        // activity here previously meant the app was never brought back.
        await browser.terminateApp(config.app.package).catch(() => {})
        await browser.activateApp(config.app.package).catch(() => {})
        await browser.pause(4000)
        await clearBlockingOverlays()

        // The language pop-up hides Home's search bar, so clear once more.
        if (await this.isHome()) return true
        await clearBlockingOverlays()
        return this.isHome()
    }
}

module.exports = new HomePage()
