const BasePage = require('./base.page')

/** Rewards tab. Ids verified on device 2026-12-17. */
class RewardsPage extends BasePage {
    get marker () { return $('id=minutes') }
    get rewardText () { return $('id=rewardText') }
    get minutes () { return $('id=minutes') }
    get totalBadge () { return $('id=tv_total_badge') }
    get dayFilter () { return $('id=tv_day_filter') }
    get daysSpinner () { return $('id=days_spinner') }
    get dayFilterSpinner () { return $('id=timeFilterSpinner') }
    get tortoiseBadge () { return $('id=tortoiseBadgeText') }

    async waitForLoaded (timeout = 30000) {
        await this.minutes.waitForDisplayed({ timeout })
        await browser.pause(1500)
        return this
    }

    async readingMinutes () {
        return (await this.minutes.getText().catch(() => '')).trim()
    }

    /** Empty state is "No Badges Earned Yet!"; numeric once badges exist. */
    async badgeText () {
        return (await this.totalBadge.getText().catch(() => '')).trim()
    }

    async currentRange () {
        return (await this.daysSpinner.getText().catch(() => '')).trim()
    }

    /** The range picker is a spinner; returns the option labels it offers. */
    async openRangePicker () {
        if (!(await this.daysSpinner.isExisting())) return []
        await this.daysSpinner.click()
        await browser.pause(1500)

        const options = []
        for (const el of await $$('android=new UiSelector().className("android.widget.TextView")')) {
            const t = (await el.getText().catch(() => '')).trim()
            if (t && /day|week|month|year|time/i.test(t)) options.push(t)
        }
        return [...new Set(options)]
    }
}

module.exports = new RewardsPage()