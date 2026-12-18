/**
 * TEMPORARY probe: diff every visible text on Edit Profile before and after
 * tapping Update, to reveal the validation message (error text, not a Toast).
 * Restores nothing; it does not persist a tier change by itself.
 */
const { ensureSignedIn, waitForAppHome } = require('../helpers/app')
const { clearBlockingOverlays } = require('../helpers/popups')
const { tapNative } = require('../helpers/gestures')
const Nav = require('../pageobjects/nav.page')
const fs = require('node:fs')

async function allTexts () {
    const out = []
    for (const el of await $$('android=new UiSelector().textMatches(".+")')) {
        const t = (await el.getText().catch(() => '')).trim()
        if (t) out.push(t)
    }
    return [...new Set(out)]
}

describe('probe update diff', () => {
    before(async () => {
        await ensureSignedIn()
        await waitForAppHome()
        fs.writeFileSync('probe-diff.txt', '')
    })

    it('diffs the form around Update', async () => {
        const log = (s) => fs.appendFileSync('probe-diff.txt', s + '\n')

        await Nav.openProfile()
        await browser.pause(1500)
        const profileTexts = await allTexts()
        log(`PROFILE texts: ${profileTexts.join(' | ')}`)

        await $('id=edit_profile').click()
        await browser.pause(2500)
        const before = await allTexts()
        log(`\nBEFORE texts: ${before.join(' | ')}`)

        // Pick "3 to 8 Years" (index 0)
        const dd = $('id=agegroup_dropdown')
        const loc = await dd.getLocation()
        const size = await dd.getSize()
        await clearBlockingOverlays()
        await tapNative(loc.x + size.width / 2, loc.y + size.height / 2)
        await browser.pause(2000)
        await tapNative(loc.x + size.width / 2, loc.y + 158 + 126 * 0)
        await browser.pause(1500)
        log(`\nAFTER PICK dropdown="${(await dd.getText()).trim()}"`)

        const sub = $('id=submitbutton')
        const sl = await sub.getLocation()
        const ss = await sub.getSize()
        await tapNative(sl.x + ss.width / 2, sl.y + ss.height / 2)

        for (const wait of [800, 1500, 3000]) {
            await browser.pause(wait)
            const now = await allTexts()
            const added = now.filter((t) => !before.includes(t))
            log(`+${wait}ms added: ${added.length ? added.join(' | ') : '(none)'}`)
        }

        const src = await driver.getPageSource()
        log(`\nstill on edit: ${src.includes('agegroup_dropdown')}`)
        log(`has error-ish class nodes: ${(src.match(/error/gi) || []).length}`)
        console.log('[probe] diff done')
    })
})
