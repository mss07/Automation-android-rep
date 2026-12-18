/**
 * TEMPORARY probe - not part of the suite.
 * Answers two questions the last run left open:
 *  1. Does the bottom nav bar exist on a section listing / Learn listing?
 *  2. Do the section landings (Books by Language/Genre/Age) show a filter icon?
 */
const { ensureSignedIn, waitForAppHome } = require('../helpers/app')
const HomePage = require('../pageobjects/home.page')
const fs = require('node:fs')

async function snapshot (label) {
    const ids = []
    for (const el of await $$('android=new UiSelector().resourceIdMatches(".*")')) {
        const id = await el.getAttribute('resource-id').catch(() => '')
        if (id) ids.push(id.replace('national.digital.library:id/', ''))
    }
    const uniq = [...new Set(ids)].sort()
    const lines = [
        `===== ${label} =====`,
        `navigation_home present: ${ids.includes('navigation_home')}`,
        `navigation_bar_item present: ${uniq.some((i) => i.startsWith('navigation_bar_item'))}`,
        `img_filter present: ${ids.includes('img_filter')}`,
        `search_bar present: ${ids.includes('search_bar')}`,
        `app_name_tv_1 present: ${ids.includes('app_name_tv_1')}`,
        `menu_button present: ${ids.includes('menu_button')}`,
        `bookname count: ${ids.filter((i) => i === 'bookname').length}`,
        `ids: ${uniq.slice(0, 40).join(', ')}`,
    ]
    fs.appendFileSync('probe-nav.txt', lines.join('\n') + '\n')
    console.log(`[probe] ${label}`)
}

describe('probe nav + landings', () => {
    before(async () => {
        await ensureSignedIn()
        await waitForAppHome()
    })

    it('snapshots', async () => {
        fs.writeFileSync('probe-nav.txt', '')
        await snapshot('HOME')

        const learn = await HomePage.openShelf('Learn')
        await snapshot(`LEARN LISTING (opened=${learn})`)

        await HomePage.goHome()
        await snapshot('AFTER goHome from Learn')

        for (const shelf of ['Books by Language', 'Books by Genre', 'Books by Age Group']) {
            const ok = await HomePage.openShelf(shelf)
            await snapshot(`${shelf} (opened=${ok})`)
            await HomePage.goHome().catch(() => {})
        }
    })
})
