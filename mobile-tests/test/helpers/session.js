/**
 * Login for the suite.
 *
 * The NDL backend throttles repeated "Send OTP" requests for the same account
 * (~1 min). With noReset: false every session reinstalls the app, so a second
 * spec file hits that cooldown and the in-app tap silently does nothing.
 *
 * Strategy: tap "Send OTP" once (best effort), then *ask the API* for whatever
 * OTP is currently valid. The API always returns the newest code, so a throttled
 * tap does not matter as long as a code was generated.
 *
 * A lock file serialises logins so parallel workers cannot send competing
 * requests (same approach as the web QA suite's auth-session.js).
 */
const fs = require('node:fs')
const path = require('node:path')
const config = require('../config')
const { fetchOtp } = require('./otp')
const { dismissSystemPermission, clearBlockingOverlays } = require('./popups')
const LoginPage = require('../pageobjects/login.page')

const LOCK = path.join(config.paths.session, 'login.lock')
const LOCK_STALE_MS = 3 * 60 * 1000

function ensureDir () {
    fs.mkdirSync(config.paths.session, { recursive: true })
}

function acquireLock () {
    ensureDir()
    try {
        const fd = fs.openSync(LOCK, 'wx')
        fs.writeSync(fd, String(Date.now()))
        fs.closeSync(fd)
        return true
    } catch {
        try {
            if (Date.now() - fs.statSync(LOCK).mtimeMs > LOCK_STALE_MS) {
                fs.unlinkSync(LOCK)
                return acquireLock()
            }
        } catch {
            return acquireLock()
        }
        return false
    }
}

function releaseLock () {
    try { fs.unlinkSync(LOCK) } catch { /* already gone */ }
}

async function waitForLock (timeoutMs = 60000) {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
        if (acquireLock()) return true
        await browser.pause(1000)
    }
    return false
}

/**
 * True when the app is past the auth screens.
 *
 * Must NOT be "is on Home": listings and detail screens have no Home chrome and
 * no bottom nav, which previously looked like "signed out" and made the fixture
 * try to log in while already inside the app (it then waited forever for
 * emailInput). Signed-in is therefore "the app UI is present and no auth field is".
 */
async function isSignedIn () {
    // The runtime-permission dialog sits on top of everything and hides app ids.
    await dismissSystemPermission()

    if (await $('id=emailInput').isExisting()) return false
    if (await $('id=et_otp1').isExisting()) return false

    const appChrome = [
        'search_bar', 'navigation_home', 'drawer_layout',
        'app_name_tv_1', 'menu_button', 'toolbar',
    ]
    for (const id of appChrome) {
        if (await $(`id=${id}`).isExisting()) return true
    }

    // Not on an auth screen, but chrome may be hidden by an in-app overlay.
    await clearBlockingOverlays()
    for (const id of appChrome) {
        if (await $(`id=${id}`).isExisting()) return true
    }
    return false
}

/**
 * Sign in if needed. Safe to call from every spec — it no-ops when already in.
 * @param {string} identifier phone/email for the test account
 * @returns {Promise<boolean>} true when a login was performed
 */
async function loginOnce (identifier = config.account) {
    if (await isSignedIn()) return false

    // Wait for the app to settle before deciding it is an auth screen: a cold
    // start spends ~15s on the splash, where neither Home nor a login field exists.
    const deadline = Date.now() + 60000
    while (Date.now() < deadline) {
        await dismissSystemPermission()
        if (await $('id=emailInput').isExisting()) break
        if (await isSignedIn()) return false
        await clearBlockingOverlays()
        await browser.pause(1200)
    }

    if (!(await $('id=emailInput').isExisting())) {
        // Still no auth field and not signed in: report instead of hanging 30s.
        throw new Error('Not signed in and no login field appeared (app did not settle)')
    }

    await LoginPage.emailInput.waitForDisplayed({ timeout: 30000 })
    await LoginPage.requestOtp(identifier)

    // Ask the API rather than trusting the tap: the code may be from an earlier
    // request if this one was throttled.
    const code = await fetchOtp(identifier)
    await LoginPage.enterOtp(code)
    await LoginPage.submit()

    const loginDeadline = Date.now() + 90000
    while (Date.now() < loginDeadline) {
        if (await isSignedIn()) return true
        await browser.pause(1500)
    }
    throw new Error(`Login did not reach Home (identifier ${identifier})`)
}

module.exports = { loginOnce, isSignedIn, acquireLock, releaseLock, waitForLock, account: config.account }
