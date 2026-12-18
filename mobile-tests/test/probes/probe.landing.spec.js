const { ensureSignedIn, waitForAppHome } = require('../helpers/app')
const HomePage = require('../pageobjects/home.page')
const fs = require('node:fs')

describe('probe landings', () => {
    before(async () => {
        await ensureSignedIn()
        await waitForAppHome()
    })

    it('dumps each landing', async () => {
        fs.writeFileSync('probe-landing.txt', '')
        for (const shelf of ['Books by Language', 'Books by Genre', 'Books by Age Group']) {
            await HomePage.goHome()
            const ok = await HomePage.openShelf(shelf)
            await browser.pause(2500)

            const texts = []
            const ids = []
            for (const el of await $$('android=new UiSelector()')) {
                const t = (await el.getText().catch(() => '')).trim()
                const id = (await el.getAttribute('resource-id').catch(() => ''))
                    .replace('national.digital.library:id/', '')
                if (id) ids.push(id)
                if (t) texts.push(t.slice(0, 40))
            }
            fs.appendFileSync('probe-landing.txt', [
                `\n===== ${shelf} (openShelf=${ok}) =====`,
                `img_filter: ${ids.includes('img_filter')}`,
                `search_bar: ${ids.includes('search_bar')}`,
                `app_name_tv_1: ${ids.includes('app_name_tv_1')}`,
                `bookname: ${ids.filter((i) => i === 'bookname').length}`,
                `lang_card: ${ids.filter((i) => i === 'lang_card').length}`,
                `texts: ${texts.slice(0, 14).join(' | ')}`,
                `ids: ${[...new Set(ids)].slice(0, 25).join(', ')}`,
            ].join('\n') + '\n')
            console.log(`[probe] ${shelf} openShelf=${ok}`)
        }
    })
})
