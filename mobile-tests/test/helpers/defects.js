/**
 * Known-defect handling for cases that assert a documented bug.
 *
 * The case still runs. If the ASSERTION fails, the bug reproduced and the test is
 * reported as pending instead of turning the run red. If the assertions start
 * passing, the test fails loudly so the tag gets removed - a silently-green
 * known-defect test is a stale tag.
 *
 * Only assertion failures count as "reproduced". A missing element or a
 * navigation error is an infrastructure problem, and treating it as a reproduced
 * defect would hide a genuinely broken locator. Those rethrow.
 *
 * Usage inside a Mocha test:
 *     await knownDefect(this, async () => { ...assertions... })
 */
const KNOWN_DEFECT_TAG = 'known-defect'

const isTagged = (title = '') => title.toLowerCase().includes(KNOWN_DEFECT_TAG)

/** Errors that mean "the app behaved as documented" rather than "the test broke". */
function isAssertionFailure (err) {
    const name = (err && err.name) || ''
    const msg = (err && err.message) || ''
    if (/Assertion|Expect/i.test(name)) return true
    // @wdio/expect-matches and jest-style expect both surface this way.
    return /expect\(|Expected:|toEqual|toBe|not to be|Received:/i.test(msg)
}

/** Errors that always mean infrastructure, never a reproduced defect. */
function isInfrastructureFailure (err) {
    const msg = (err && err.message) || ''
    return /no such element|element .* not displayed|still not displayed|stale element|did not appear|timed out|invalid session|ECONNREFUSED/i
        .test(msg)
}

async function knownDefect (ctx, fn) {
    try {
        await fn()
    } catch (err) {
        if (isInfrastructureFailure(err) || !isAssertionFailure(err)) {
            // Genuine breakage: do not disguise it as a known defect.
            throw err
        }
        // Log the assertion that reproduced, so every skip is auditable rather
        // than an unexplained "skipped".
        const msg = ((err && err.message) || String(err)).split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 3).join(' / ')
        console.log(`  · DEFECT REPRODUCED — ${msg}`)
        ctx.skip()
        return
    }
    throw new Error(
        `${KNOWN_DEFECT_TAG}: this case now passes - the bug is fixed, remove the ${KNOWN_DEFECT_TAG} tag.`
    )
}

module.exports = { KNOWN_DEFECT_TAG, isTagged, knownDefect, isAssertionFailure, isInfrastructureFailure }
