/**
 * TEMPORARY probe - not part of the suite.
 * Prints the REAL option labels in the filter sheet so tests match them instead
 * of assuming a format. Read-only.
 */
const { requireAuth } = require('../fixtures/app')
const FilterSheet = require('../pageobjects/filtersheet.page')
const HomePage = require('../pageobjects/home.page')
const fs = require('node:fs')

describe('probe filter options', () => {
    before(async () => { await requireAuth() })

    it('dumps category + option labels', async () => {
        const out = []
        const log = (s) => out.push(s)

        await HomePage.openShelf('Popular Books')
        await FilterSheet.open()
        log(`categories: ${(await FilterSheet.categoryNames()).join(' | ')}`)

        for (const cat of ['Age', 'Language']) {
            const opened = await FilterSheet.expandCategory(cat)
            log(`\n[${cat}] expanded=${opened}`)
            const labels = []
            for (const el of await $$('id=tvOption')) {
                const t = (await el.getText().catch(() => '')).trim()
                if (t) labels.push(t)
            }
            log(`  options (${labels.length}): ${labels.join(' | ')}`)
        }

        fs.writeFileSync('probe-filter-options.txt', out.join('\n'))
        console.log('[probe] filter options dumped')
    })
})
