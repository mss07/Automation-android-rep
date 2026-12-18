/**
 * Step logging.
 *
 * Deliberately decoupled from the reporter: `allure.addStep(name, body)` does not
 * reliably invoke `body` (it silently produced `undefined` here and broke shelf
 * collection). So the function is ALWAYS called directly, and the label is only
 * recorded as a side effect. Logging can never change control flow or results.
 */

let allure
try {
    allure = require('@wdio/allure-reporter').default
} catch {
    allure = null
}

function record (name, status, ms, error) {
    const suffix = status === 'passed' ? `${ms}ms` : `FAILED after ${ms}ms: ${error && error.message}`
    console.log(`  · ${name} — ${status} (${suffix})`)

    if (allure && typeof allure.addAttachment === 'function') {
        try {
            allure.addAttachment(`${name} [${status}]`, suffix, 'text/plain')
        } catch { /* reporting is best-effort */ }
    }
}

/**
 * Run `fn`, logging it as a named step. Returns fn's result, always.
 * @template T
 * @param {string} name step title
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
async function step (name, fn) {
    const start = Date.now()
    try {
        const result = await fn()
        record(name, 'passed', Date.now() - start)
        return result
    } catch (err) {
        record(name, 'failed', Date.now() - start, err)
        throw err
    }
}

/** Attach arbitrary JSON to the report (best-effort). */
function attach (name, content) {
    if (allure && typeof allure.addAttachment === 'function') {
        try {
            allure.addAttachment(name, JSON.stringify(content, null, 2), 'application/json')
        } catch { /* best-effort */ }
    }
}

module.exports = { step, attach }
