const BasePage = require('./base.page')
const BottomNav = require('./components/bottom-nav')

class ProfilePage extends BasePage {
    get marker () { return $('id=age_group') }
    get ageGroup () { return $('id=age_group') }
    get editProfile () { return $('id=edit_profile') }
    get username () { return $('id=text_username') }
    get email () { return $('id=text_email') }
    get dayStreak () { return $('id=day_streak_value') }
    get visitedBooks () { return $('id=readedbooks_value') }

    /** Open Profile from wherever we are that has the bottom nav. */
    async open () {
        await BottomNav.open('Profile')
        return this.waitForLoaded()
    }

    async ageGroupText () {
        return this.text(this.ageGroup)
    }

    /** e.g. "Age Group: 8 to 11 Years" -> "8 to 11 Years" */
    async currentTier () {
        return (await this.ageGroupText()).replace(/^.*?:\s*/, '').trim()
    }

    async openEditProfile () {
        // The card is a TextView whose element click is unreliable, and a native
        // tap misses if the layout is still settling. Try both and verify.
        for (let attempt = 0; attempt < 2; attempt++) {
            if (await $('id=agegroup_dropdown').isExisting()) return this

            await this.editProfile.click().catch(() => {})
            await browser.pause(1200)
            if (await $('id=agegroup_dropdown').isExisting()) return this

            const loc = await this.editProfile.getLocation().catch(() => null)
            const size = await this.editProfile.getSize().catch(() => null)
            if (loc && size) {
                await require('../helpers/gestures').tapNative(
                    loc.x + size.width / 2,
                    loc.y + size.height / 2
                )
                await browser.pause(1500)
            }
        }

        await $('id=agegroup_dropdown').waitForDisplayed({ timeout: 15000 })
        return this
    }

    /** Return to Home from Profile (Profile has the nav bar, so this is safe). */
    async backToHome () {
        await BottomNav.open('Home')
        await browser.pause(1000)
        return this
    }
}

module.exports = new ProfilePage()
