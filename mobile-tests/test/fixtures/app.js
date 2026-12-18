/**
 * App/session fixture.
 *
 * `requireAuth()` is the single entry point every spec uses. It signs in only
 * when needed and leaves the app on Home with all overlays dismissed, so specs
 * start from a known state instead of inheriting the previous test's screen.
 */
const config = require('../config')
const { loginOnce, isSignedIn } = require('../helpers/session')
const { dismissSystemPermission, clearBlockingOverlays, isHomeScreen } = require('../helpers/popups')
const HomePage = require('../pageobjects/home.page')

/** Poll until Home's own chrome exists, clearing overlays as they appear. */
async function waitForHome (timeoutMs = 60000) {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
        if (await HomePage.isHome()) {
            await HomePage.waitForLoaded()
            return true
        }
        await clearBlockingOverlays()
        await browser.pause(1200)
    }
    throw new Error(`Home did not appear within ${timeoutMs}ms`)
}

/**
 * Sign in (if needed) and land on a clean Home screen.
 *
 * Safe from any screen: if a previous test left the app on Profile, a listing or
 * a detail page (none of which have the Home search bar), it navigates back first
 * instead of waiting forever for a search bar that cannot appear.
 */
async function requireAuth () {
    await loginOnce(config.account)
    if (!(await HomePage.isHome())) {
        await HomePage.goHome().catch(() => {})
    }
    await waitForHome()
    await clearBlockingOverlays()
    return HomePage
}

/**
 * Wait until the app has settled on Home or an auth screen.
 * A cold start spends ~15s on the splash screen, where neither exists.
 */
async function settle (timeoutMs = 60000) {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
        await dismissSystemPermission()
        if (await isHomeScreen()) return 'home'
        if (await $('id=emailInput').isExisting()) return 'login'
        if (await $('id=et_otp1').isExisting()) return 'otp'
        await clearBlockingOverlays()
        await browser.pause(1500)
    }
    return 'unknown'
}

/** Launch the app fresh and land on Home (re-login only if the session was lost). */
async function relaunch () {
    await browser.terminateApp(config.app.package).catch(() => {})
    // activateApp takes only the package id; passing an activity here means the
    // app is never brought back and every later wait times out.
    await browser.activateApp(config.app.package).catch(() => {})
    const where = await settle()
    if (where === 'home') return waitForHome()
    return requireAuth()
}

module.exports = { requireAuth, waitForHome, relaunch }
