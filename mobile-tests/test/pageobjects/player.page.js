const BasePage = require('./base.page')

/**
 * ReadSmart player. It opens in landscape over the listing.
 * Ids from the exploration report: playerView, readMore, back, exo_progress.
 */
class PlayerPage extends BasePage {
    get marker () { return $('id=playerView') }
    get playerView () { return $('id=playerView') }
    get title () { return $('id=title') }
    get readMore () { return $('id=readMore') }
    get back () { return $('id=back') }
    get progress () { return $('id=exo_progress') }
    get playPause () { return $('id=exo_play_pause') }
    get settings () { return $('id=exo_settings') }

    async isOpen () {
        return this.playerView.isExisting()
    }

    async playerTitle () {
        return (await this.title.getText().catch(() => '')).trim()
    }

    /** Play/Pause state comes from the button's own content-desc. */
    async playbackLabel () {
        if (!(await this.playPause.isExisting())) return ''
        return (await this.playPause.getAttribute('content-desc').catch(() => '')) || ''
    }

    /** Toggle playback and report the new label. */
    async togglePlayback () {
        await this.playPause.waitForDisplayed({ timeout: 15000 })
        await this.playPause.click()
        await browser.pause(1500)
        return this.playbackLabel()
    }

    async progressLabel () {
        if (!(await this.progress.isExisting())) return ''
        return (await this.progress.getAttribute('content-desc').catch(() => '')) || ''
    }

    async backLabel () {
        if (!(await this.back.isExisting())) return ''
        return (await this.back.getAttribute('content-desc').catch(() => '')) || ''
    }

    async goBack () {
        if (await this.back.isExisting()) {
            await this.back.click().catch(() => {})
        } else {
            await browser.back().catch(() => {})
        }
        await browser.pause(2500)
        return this
    }
}

module.exports = new PlayerPage()