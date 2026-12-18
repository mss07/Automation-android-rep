const BasePage = require('./base.page')
const { clearBlockingOverlays } = require('../helpers/popups')

/** Left drawer opened from id/menu_button (TC-150, TC-151). */
class DrawerPage extends BasePage {
    get marker () { return $('id=drawerHeader') }
    get menuButton () { return $('id=menu_button') }
    get header () { return $('id=drawerHeader') }
    get username () { return $('id=username') }
    get email () { return $('id=emailTxt') }
    get visitorCount () { return $('id=vistor_count_value') }
    get entries () { return $('id=navigation_recycler_view') }
    get appVersion () { return $('id=app_version') }

    async open () {
        await clearBlockingOverlays()
        await this.menuButton.waitForDisplayed({ timeout: 20000 })
        await this.menuButton.click()
        await this.header.waitForDisplayed({ timeout: 15000 })
        await browser.pause(1200)
        return this
    }

    async isOpen () {
        return this.header.isExisting()
    }

    async visitorCountText () {
        return (await this.visitorCount.getText().catch(() => '')).trim()
    }

    async versionText () {
        return (await this.appVersion.getText().catch(() => '')).trim()
    }

    /** Menu rows are TextViews inside the drawer list. */
    async labels () {
        const out = []
        for (const el of await $$('android=new UiSelector().className("android.widget.TextView")')) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t) out.push(t)
        }
        return [...new Set(out)]
    }

    /** Tap a drawer entry by its visible label (TC-151). */
    async openEntry (label) {
        const target = $(`android=new UiSelector().className("android.widget.TextView").textContains("${label}")`)
        if (!(await target.isExisting())) return false
        await target.click()
        await browser.pause(3000)
        return true
    }

    async close () {
        if (await this.isOpen()) await browser.back().catch(() => {})
        await browser.pause(1200)
        return this
    }
}

module.exports = new DrawerPage()