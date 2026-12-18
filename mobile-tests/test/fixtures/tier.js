/**
 * Tier state as a fixture, not a test step.
 *
 * Why this exists: changing the tier in `afterEach` was skipped whenever a test
 * crashed, which could strand the account on another age group. `withTier`
 * restores in a `finally`, so that cannot happen.
 *
 * Only the Age Group field is ever modified (Update needs no OTP - verified
 * 2026-12-15, age_tier_report.md section 3).
 */
const fs = require('node:fs')
const path = require('node:path')
const config = require('../config')
const EditProfilePage = require('../pageobjects/editprofile.page')
const ProfilePage = require('../pageobjects/profile.page')
const HomePage = require('../pageobjects/home.page')

// Tier list + expectations live in test/data/tiers.json - single source of truth.
const TIERS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tiers.json'), 'utf8'))
const RESTORE = TIERS.restore

/** Current tier from Profile, or whatever the screen reports. */
async function currentTier () {
    await HomePage.goHome()
    await ProfilePage.open()
    try {
        return await ProfilePage.currentTier()
    } finally {
        await HomePage.goHome()
    }
}

/**
 * Change the profile Age Group through the real UI and verify it stuck.
 *
 * Recovery first: a previous failure can leave the app on Edit Profile or a
 * listing, neither of which has a bottom nav bar, so Home must be restored before
 * the Profile tab is usable.
 *
 * @returns {Promise<boolean>} true when the tier actually changed
 */
async function setAgeGroup (tier) {
    if (!TIERS.all.includes(tier)) {
        throw new Error(`Unknown tier "${tier}". Expected one of: ${TIERS.all.join(', ')}`)
    }

    await HomePage.goHome()
    await ProfilePage.open()
    if ((await ProfilePage.currentTier()) === tier) {
        // Already on this tier; leave the app on Home because callers expect it.
        await HomePage.goHome()
        return false
    }

    await ProfilePage.openEditProfile()
    await EditProfilePage.selectTier(tier)
    await EditProfilePage.save()

    // Profile can still show the previous value until re-read.
    await HomePage.goHome()
    await ProfilePage.open()
    const now = await ProfilePage.currentTier()
    if (now !== tier) throw new Error(`Age group did not change to "${tier}" (shows "${now}")`)

    await HomePage.goHome()
    return true
}

/**
 * Run `fn` with the profile on `tier`, then restore the default tier.
 * @param {string} tier one of data/tiers.json -> all
 * @param {() => Promise<any>} fn
 */
async function withTier (tier, fn) {
    if (!TIERS.all.includes(tier)) {
        throw new Error(`Unknown tier "${tier}". Known: ${TIERS.all.join(', ')}`)
    }

    await setAgeGroup(tier)
    try {
        return await fn()
    } finally {
        try {
            await setAgeGroup(RESTORE)
        } catch (err) {
            // Never mask the original failure, but leave a trail.
            console.error(`[tier-fixture] restore to "${RESTORE}" failed: ${err.message}`)
        }
    }
}

/** Iterate every tier, restoring after each so a failure cannot leak. */
async function eachTier (fn) {
    for (const tier of TIERS.all) {
        await withTier(tier, () => fn(tier, TIERS.expectations[tier]))
    }
}

module.exports = { TIERS, RESTORE, currentTier, setAgeGroup, withTier, eachTier, account: config.account }
