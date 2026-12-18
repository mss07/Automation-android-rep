/**
 * TEMPORARY probe - not part of the suite.
 * Dumps the ReadSmart player's ids and content-descs so TC-161/162 use what is
 * actually rendered rather than report assumptions.
 */
const { requireAuth } = require('../fixtures/app')
const HomePage = require('../pageobjects/home.page')
const ListingPage = require('../pageobjects/listing.page')
const fs = require('node:fs')

describe('probe player', () => {
    before(async () => { await requireAuth() })

    it('dumps the player hierarchy', async () => {
        await HomePage.goHome()
        const opened = await HomePage.openShelf('ReadSmart')
        if (!opened) { console.log('[probe] ReadSmart shelf did not open'); return }
        await ListingPage.waitForLoaded()

        const card = (await $$('id=bookname'))[0]
        await card.click()
        await browser.pause(5000)

        const src = await driver.getPageSource()
        fs.writeFileSync('probe-player-source.xml', src)

        const rows = []
        for (const el of await $$('android=new UiSelector().classNameMatches(".*")')) {
            const id = (await el.getAttribute('resource-id').catch(() => '')) || ''
            const cd = (await el.getAttribute('content-desc').catch(() => '')) || ''
            const cls = (await el.getAttribute('class').catch(() => '')).split('.').pop()
            const text = (await el.getText().catch(() => '')).trim()
            if (!/^[\w:]/.test(id.replace('national.digital.library:id/', '')) && !cd && !text) continue
            rows.push(`${cls} id="${id.replace('national.digital.library:id/', '')}" cd="${cd}" text="${text.slice(0, 40)}"`)
        }
        fs.writeFileSync('probe-player.txt', rows.join('\n'))
        console.log(`[probe] player rows=${rows.length}`)
    })
})
