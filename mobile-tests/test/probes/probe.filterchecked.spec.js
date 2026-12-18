/**
 * TEMPORARY probe - not part of the suite.
 * Pairs each id/tvOption label with its sibling id/cbOption checked state by row
 * position, so "preselected" can be distinguished from "merely present".
 * Read-only.
 */
const { requireAuth } = require('../fixtures/app')
const FilterSheet = require('../pageobjects/filtersheet.page')
const HomePage = require('../pageobjects/home.page')
const { profile } = require('../data/accounts.json')
const fs = require('node:fs')

async function checkedIn (category) {
    await FilterSheet.expandCategory(category)
    const found = new Map()

    for (let i = 0; i < 8; i++) {
        const boxes = await $$('id=cbOption')
        const labels = await $$('id=tvOption')

        const rows = []
        for (const l of labels) {
            const t = (await l.getText().catch(() => '')).trim()
            const loc = await l.getLocation().catch(() => null)
            if (t && loc) rows.push({ text: t, y: loc.y })
        }
        for (const b of boxes) {
            const loc = await b.getLocation().catch(() => null)
            if (!loc) continue
            const checked = (await b.getAttribute('checked').catch(() => '')) === 'true'
            // Same row = closest label within a few pixels vertically.
            let best = null
            for (const r of rows) {
                if (!best || Math.abs(r.y - loc.y) < Math.abs(best.y - loc.y)) best = r
            }
            if (best && Math.abs(best.y - loc.y) < 40) {
                found.set(best.text, found.get(best.text) || checked)
            }
        }

        await browser.performActions([{
            type: 'pointer',
            id: 'f1',
            parameters: { pointerType: 'touch' },
            actions: [
                { type: 'pointerMove', duration: 0, x: 540, y: 1400 },
                { type: 'pointerDown', button: 0 },
                { type: 'pointerMove', duration: 400, x: 540, y: 1000 },
                { type: 'pointerUp', button: 0 },
            ],
        }]).catch(() => {})
        await browser.releaseActions().catch(() => {})
        await browser.pause(600)
    }
    return found
}

describe('probe checked state', () => {
    before(async () => { await requireAuth() })

    it('reports which options are actually checked', async () => {
        const out = []
        await HomePage.openShelf('Popular Books')
        await FilterSheet.open()

        for (const cat of ['Age Group', 'Languages', 'Genres']) {
            const map = await checkedIn(cat)
            const checked = [...map.entries()].filter(([, v]) => v).map(([k]) => k)
            out.push(`[${cat}] rendered=${map.size} checked=${checked.length}: ${checked.join(', ') || '(none)'}`)
        }

        out.push(`\nprofile languages: ${profile.languages.join(', ')}`)
        fs.writeFileSync('probe-filter-checked.txt', out.join('\n'))
        console.log('[probe] checked state dumped')
    })
})
