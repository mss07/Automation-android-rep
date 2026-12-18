const CROSS = 'national.digital.library:id/imageViewCross'

/** "Your Selected Book Languages" dialog. Can block taps while absent from text dump. */
async function dismissLanguagePopup () {
    const cross = $(`id=${CROSS}`)
    if (await cross.isExisting()) {
        await cross.click()
        await browser.pause(600)
        return true
    }
    return false
}

/** In-app "Notification Permission Required" alert; Cancel = android:id/button2. */
async function dismissAppNotice () {
    const cancel = $('id=android:id/button2')
    if (await cancel.isExisting()) {
        await cancel.click()
        await browser.pause(600)
        return true
    }
    return false
}

/** System runtime-permission dialog after first login. Never grant. */
async function dismissSystemPermission () {
    const deny = $('id=com.android.permissioncontroller:id/permission_deny_button')
    if (await deny.isExisting()) {
        await deny.click()
        await browser.pause(800)
        return true
    }
    return false
}

/** Run every dismissal; safe to call repeatedly. */
async function clearBlockingOverlays () {
    const system = await dismissSystemPermission()
    const popup = await dismissLanguagePopup()
    const notice = await dismissAppNotice()
    return { system, popup, notice }
}

/**
 * Home is interactive only once every overlay is gone.
 *
 * Waits on the search bar, not the nav bar: the nav bar is missing on some Home
 * states and on every listing/detail screen, which made this hang for 30s.
 */
/**
 * True when the app is on the Home tab.
 *
 * Deliberately inline: `search_bar` alone is NOT Home (listings have it too), and
 * requiring the HomePage class here would create a popups <-> pageobjects cycle.
 */
async function isHomeScreen () {
    const hasSearch = await $('id=search_bar').isExisting()
    if (!hasSearch) return false
    return !(await $('id=toolbar').isExisting())
}

async function waitForHome () {
    const deadline = Date.now() + 30000
    while (Date.now() < deadline) {
        if (await isHomeScreen()) break
        await clearBlockingOverlays()
        await browser.pause(1000)
    }
    for (let i = 0; i < 3; i++) await clearBlockingOverlays()
    await browser.pause(700)
}

module.exports = {
    dismissLanguagePopup,
    dismissAppNotice,
    dismissSystemPermission,
    clearBlockingOverlays,
    waitForHome,
    isHomeScreen,
}
