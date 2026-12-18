#!/usr/bin/env node
/**
 * Reports which Auto cases from test_cases.md have automation code.
 *
 * A case counts as covered when its id appears in a file under test/specs.
 * This is a presence check, not a pass/fail check - run the suite for that.
 *
 *   node scripts/case-coverage.js
 */
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const repoRoot = path.join(root, '..')

function readCases () {
    const file = path.join(repoRoot, 'test_cases.md')
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    const out = []
    for (let i = 0; i < lines.length; i++) {
        const m = /^###\s+(TC-\d+[a-z]?)\s*[\u2014\u2013-]\s*(.+)$/.exec(lines[i].trim())
        if (!m) continue

        let automation = ''
        let priority = ''
        for (let j = i + 1; j < Math.min(i + 9, lines.length); j++) {
            const a = /Automation:\*\*\s*(\w+)/.exec(lines[j])
            const p = /Priority:\*\*\s*(P\d)/.exec(lines[j])
            if (a) automation = a[1]
            if (p) priority = p[1]
            if (automation && priority) break
        }
        out.push({ id: m[1], title: m[2].trim(), automation, priority })
    }
    return out
}

function specText () {
    const dir = path.join(root, 'test', 'specs')
    return fs.readdirSync(dir)
        .filter((f) => f.endsWith('.js'))
        .map((f) => ({ file: f, text: fs.readFileSync(path.join(dir, f), 'utf8') }))
}

const cases = readCases()
const specs = specText()

const covered = []
const missing = []
for (const c of cases) {
    const where = specs.filter((s) => s.text.includes(c.id)).map((s) => s.file)
    if (where.length) covered.push({ ...c, where })
    else missing.push(c)
}

const auto = cases.filter((c) => c.automation === 'Auto')
const autoCovered = auto
    .map((c) => {
        const hit = covered.find((x) => x.id === c.id)
        return hit ? { ...c, where: hit.where } : null
    })
    .filter(Boolean)
const autoMissing = auto.filter((c) => !autoCovered.some((x) => x.id === c.id))

const lines = []
lines.push('# Case coverage')
lines.push('')
lines.push(`Generated from test_cases.md. Total cases: ${cases.length}.`)
lines.push('')
lines.push('## Auto cases')
lines.push('')
lines.push(`- Auto total: **${auto.length}**`)
lines.push(`- With automation code: **${autoCovered.length}**`)
lines.push(`- Without: **${autoMissing.length}**`)
lines.push('')
if (autoMissing.length) {
    lines.push('### Auto cases with no code yet')
    lines.push('')
    for (const c of autoMissing) lines.push(`- ${c.id} [${c.priority}] ${c.title}`)
    lines.push('')
}
lines.push('### Covered Auto cases')
lines.push('')
for (const c of autoCovered) {
    lines.push(`- ${c.id} [${c.priority}] ${c.where.join(', ')}`)
}

const others = cases.filter((c) => c.automation !== 'Auto')
lines.push('')
lines.push('## Non-Auto cases (not expected in the suite)')
lines.push('')
for (const c of others) lines.push(`- ${c.id} [${c.automation}] ${c.title}`)

const out = path.join(root, 'CASE_COVERAGE.md')
fs.writeFileSync(out, lines.join('\n'), 'utf8')

console.log(`total=${cases.length} auto=${auto.length} covered=${autoCovered.length} missing=${autoMissing.length}`)
console.log(`written ${out}`)