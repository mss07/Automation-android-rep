#!/usr/bin/env node
/**
 * Extracts failing tests and their assertion messages from a WDIO spec-reporter log.
 *
 * The raw logs are megabytes of webdriver command noise, so grepping them for the
 * failure is painful. This reads the reporter section and prints one block per
 * failing test.
 *
 *   node scripts/failures.js logs\filters.txt
 *   node scripts/failures.js logs\*.txt        (PowerShell expands the glob)
 */
const fs = require('node:fs')
const path = require('node:path')

const files = process.argv.slice(2)
if (!files.length) {
    console.error('usage: node scripts/failures.js <log> [<log> ...]')
    process.exit(1)
}

let total = 0

for (const file of files) {
    if (!fs.existsSync(file)) {
        console.log(`\n===== ${path.basename(file)}  (missing)`)
        continue
    }

    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)

    // The reporter section is the last "spec" Reporter marker.
    let start = 0
    for (let i = 0; i < lines.length; i++) {
        if (/\"spec\" Reporter:/.test(lines[i])) start = i
    }

    const failed = []
    for (let i = start; i < lines.length; i++) {
        const m = /^\s*\[[^\]]+\]\s+(\d+)\)\s+(.*)$/.exec(lines[i])
        if (!m) continue

        const title = m[2].trim()
        const detail = []
        for (let j = i + 1; j < Math.min(i + 14, lines.length); j++) {
            const l = lines[j].replace(/^\s*\[[^\]]+\]\s*/, '').trim()
            if (!l) continue
            if (/^\d+\)\s/.test(l)) break
            if (/^at\s/.test(l) || /node_modules/.test(l)) continue
            detail.push(l)
            if (detail.length >= 3) break
        }
        failed.push({ title, detail })
    }

    total += failed.length
    console.log(`\n===== ${path.basename(file)}  (${failed.length} failing)`)
    for (const f of failed) {
        console.log(`  x ${f.title}`)
        for (const d of f.detail) console.log(`      ${d.slice(0, 160)}`)
    }
}

console.log(`\ntotal failing: ${total}`)