/** Vertical swipe by fractions of the screen (0 = top edge, 1 = bottom edge). */
async function swipe (fromY, toY, duration = 400) {
    const { width, height } = await browser.getWindowSize()
    const x = Math.round(width / 2)
    await browser.performActions([{
        type: 'pointer',
        id: 'finger1',
        parameters: { pointerType: 'touch' },
        actions: [
            { type: 'pointerMove', duration: 0, x, y: Math.round(height * fromY) },
            { type: 'pointerDown', button: 0 },
            { type: 'pause', duration: 100 },
            { type: 'pointerMove', duration, x, y: Math.round(height * toY) },
            { type: 'pointerUp', button: 0 },
        ],
    }])
    await browser.releaseActions()
    await browser.pause(600)
}

// Overlapping swipes: a smaller step means no shelf title can slip between two
// reads (Home recycles title nodes, so a missed frame loses that shelf).
const scrollDown = () => swipe(0.72, 0.30)
const scrollUp = () => swipe(0.30, 0.72)

/**
 * Native UiAutomator click at absolute coordinates.
 *
 * Preferred over performActions touch gestures on this device: the W3C pointer
 * sequence silently fails to open the Edit Profile Age Group dropdown, while the
 * UiAutomator gesture (the same path `adb shell input tap` uses) opens it.
 */
async function tapNative (x, y) {
    await browser.execute('mobile: clickGesture', {
        x: Math.round(x),
        y: Math.round(y),
    })
    await browser.pause(600)
}

/** Tap absolute screen coordinates. Used when an element click is swallowed. */
async function tapAt (x, y) {
    await browser.performActions([{
        type: 'pointer',
        id: 'finger1',
        parameters: { pointerType: 'touch' },
        actions: [
            { type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) },
            { type: 'pointerDown', button: 0 },
            { type: 'pause', duration: 80 },
            { type: 'pointerUp', button: 0 },
        ],
    }])
    await browser.releaseActions()
    await browser.pause(500)
}

/** Scroll back to the top of the current screen. */
async function scrollToTop (swipes = 8) {
    for (let i = 0; i < swipes; i++) await scrollUp()
}

/**
 * Collect every shelf title on Home, scrolling until nothing new appears.
 * Titles are repeated id/title nodes, so match on text (see report).
 */
async function collectShelfTitles (maxSwipes = 25) {
    // Home renders its shelves after the loading overlay clears. Wait for the
    // first title by polling: $$(...) is empty until they exist, so there is no
    // element to call waitForDisplayed on (an optional chain silently skipped it).
    await waitForFirstTitle()
    await scrollToTop()
    let seen = new Set()
    const read = async () => {
        for (const el of await $$('id=title')) {
            const t = (await el.getText()).trim()
            if (t) seen.add(t)
        }
    }

    await read()
    let stalled = 0
    for (let i = 0; i < maxSwipes && stalled < 2; i++) {
        const before = seen.size
        await scrollDown()
        await read()
        stalled = seen.size === before ? stalled + 1 : 0
    }

    // A short list usually means Home was still painting, not that shelves are
    // missing: reset to the top and collect once more before reporting it.
    if (seen.size <= 3) {
        await scrollToTop()
        seen = new Set()
        await read()
        stalled = 0
        for (let i = 0; i < maxSwipes && stalled < 2; i++) {
            const before = seen.size
            await scrollDown()
            await read()
            stalled = seen.size === before ? stalled + 1 : 0
        }
    }

    await scrollToTop()
    return [...seen]
}

/** Poll until Home has painted shelf titles, and keep requiring the same count twice. */
async function waitForFirstTitle (timeoutMs = 45000) {
    const deadline = Date.now() + timeoutMs
    let previous = -1
    while (Date.now() < deadline) {
        const count = (await $$('id=title')).length
        // Two consecutive equal, non-zero reads: one frame can catch a
        // half-rendered Home that is about to be replaced by the real list.
        if (count > 0 && count === previous) return count
        previous = count
        await browser.pause(700)
    }
    throw new Error(`No stable shelf titles appeared on Home within ${timeoutMs}ms`)
}

/** Strip the trailing " (123)" count so names compare across sessions (TC-184). */
const shelfName = (title) => title.replace(/\s*\(\d+\)\s*$/, '').trim()

const hasShelf = (titles, name) =>
    titles.some((t) => shelfName(t).toLowerCase().includes(name.toLowerCase()))

module.exports = {
    swipe, scrollDown, scrollUp, scrollToTop, tapAt, tapNative,
    collectShelfTitles, shelfName, hasShelf,
}
