/**
 * TEMPORARY probe - not part of the suite.
 * Logs in once, then dumps the live resource-ids and texts for the screens the
 * remaining specs touch, so locators can be copied from reality instead of the
 * exploration report. Run explicitly with --spec.
 */
const { ensureSignedIn, waitForAppHome } = require('../helpers/app')
const HomePage = require('../pageobjects/home.page')
const Nav = require('../pageobjects/nav.page')
const fs = require('node:fs')

async function dump (label) {
    const lines = []
    for (const el of await $$('android=new UiSelector()')) {
        const id = await el.getAttribute('resource-id').catch(() => '')
        const text = (await el.getText().catch(() => '')).trim()
        const cls = await el.getAttribute('class').catch(() => '')
        if (!id && !text) continue
        lines.push(`${cls.split('.').pop()} id="${id.replace('national.digital.library:id/', '')}" text="${text}"`)
    }
    fs.appendFileSync('probe-ids.txt', `\n===== ${label} =====\n${lines.join('\n')}\n`)
    console.log(`[probe] ${label}: ${lines.length} nodes`)
}

describe('probe', () => {
    before(async () => {
        await ensureSignedIn()
        await waitForAppHome()
    })

    it('dumps screens', async () => {
        fs.writeFileSync('probe-ids.txt', '')

        await dump('HOME')

        await HomePage.openShelf('Popular Books')
        await browser.pause(3000)
        await dump('POPULAR BOOKS LISTING')

        const cards = await $$('id=bookname')
        if (cards.length) {
            await cards[0].click()
            await browser.pause(3500)
            await dump('BOOK DETAIL')
            await browser.back().catch(() => {})
            await browser.pause(2000)
        } else {
            fs.appendFileSync('probe-ids.txt', '\n[no bookname cards on listing]\n')
        }

        await browser.back().catch(() => {})
        await browser.pause(2000)

        await Nav.open('Rewards')
        await browser.pause(3000)
        await dump('REWARDS')

        await Nav.open('Snapshots')
        await browser.pause(3000)
        await dump('SNAPSHOTS')

        await Nav.open('Profile')
        await browser.pause(2500)
        await dump('PROFILE')

        await Nav.openHome()
        const menu = $('id=menu_button')
        if (await menu.isExisting()) {
            await menu.click()
            await browser.pause(2000)
            await dump('DRAWER')
            await browser.back().catch(() => {})
        } else {
            fs.appendFileSync('probe-ids.txt', '\n[no menu_button on Home]\n')
        }
    })
})
