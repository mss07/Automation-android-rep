/**
 * TC-006, TC-008, TC-009, TC-009b, TC-139 — age tier controls shelf visibility.
 *
 * Expectations live in data/tiers.json (verified 2026-08-15 real device pass).
 * The restore happens in a `finally` inside the tier fixture, so a crashing test
 * can never leave the account on another tier.
 */
const { expect } = require('expect')
const { requireAuth } = require('../fixtures/app')
const { TIERS, withTier } = require('../fixtures/tier')
const { step } = require('../helpers/step')
const { knownDefect } = require('../helpers/defects')
const HomePage = require('../pageobjects/home.page')

const findPoetry = (shelves) => shelves.find((t) => /कविताएँ|Poems|Poetry/i.test(t))
const find = (shelves, name) => shelves.some((t) => new RegExp(name, 'i').test(t))

describe('TC-006/008/009/139 Age tier controls shelf visibility', () => {
    before(async () => { await requireAuth() })

    for (const tier of TIERS.all) {
        describe(`tier: ${tier}`, () => {
            let shelves
            const expected = TIERS.expectations[tier]

            before(async () => {
                await withTier(tier, async () => {
                    shelves = await step(`Collect shelves at ${tier}`, () => HomePage.shelves())
                    console.log(`[${tier}] ${shelves.join(' | ')}`)
                })
            })

            it(`ReadSmart is ${expected.readSmart ? 'present' : 'absent'}`, () => {
                expect(find(shelves, 'ReadSmart')).toBe(expected.readSmart)
            })

            it(`Rhymes Corner is ${expected.rhymes ? 'present' : 'absent'}`, () => {
                expect(find(shelves, 'Rhymes Corner')).toBe(expected.rhymes)
            })

            it(`Exam Warriors is ${expected.examWarriors ? 'present' : 'absent'}`, () => {
                expect(find(shelves, 'Exam Warriors')).toBe(expected.examWarriors)
            })

            it('poetry shelf is present', () => {
                expect(findPoetry(shelves)).toBeDefined()
            })

            it(`poetry shelf reads "${expected.poetry}"`, () => {
                expect((findPoetry(shelves) || '').startsWith(expected.poetry)).toBe(true)
            })
        })
    }
})

describe('TC-009b poetry shelf title is stable across tiers', () => {
    /**
     * Known defect: the shelf is localised - "कविताएँ" only at 8 to 11 Years,
     * "Poems / Poetry collection" at the other three tiers.
     */
    it('uses the Devanagari title at every tier [known-defect:poetry-title-localised]', async function () {
        await knownDefect(this, async () => {
            const titles = []
            for (const tier of TIERS.all) {
                await withTier(tier, async () => {
                    const shelves = await HomePage.shelves()
                    titles.push(`${tier}="${(findPoetry(shelves) || '').replace(/\s*\(\d+\)\s*$/, '')}"`)
                })
            }
            const devanagari = titles.filter((t) => t.includes('कविताएँ')).length
            expect(devanagari).toBe(TIERS.all.length)
        })
    })
})
