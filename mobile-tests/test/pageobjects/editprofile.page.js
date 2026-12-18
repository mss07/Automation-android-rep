/**
 * Edit Profile.
 *
 * Verified on device 2026-12-17 - three quirks that cost several failed runs:
 * 1. Age Group is an AutoCompleteTextView, not a Spinner+ListView.
 * 2. The popup it opens is INVISIBLE to Appium/uiautomator page sources, so
 *    "is the menu open?" can never be detected that way. Tap once, then pick the
 *    option by position; a second tap on the field just toggles it shut.
 * 3. Option rows render directly below the field: row centres are
 *    fieldTop + 158 + 126 * index.
 *
 * SAFETY: validation cases type into Name/Email/Phone/DOB/Zip/District/Mentor.
 * Every helper here pairs with `restoreField()` so a case can put the original
 * value back. Update is never allowed to commit a changed identity field.
 */
const { clearBlockingOverlays } = require('../helpers/popups')
const { tapNative } = require('../helpers/gestures')

const TIERS = ['3 to 8 Years', '8 to 11 Years', '11 to 14 Years', 'Young Adults']

const FIELD_TOP_TO_FIRST_ROW = 158
const ROW_HEIGHT = 126

/** Dismiss the on-screen keyboard: with Gboard up, field taps land on the IME. */
async function hideKeyboardHard () {
    for (let i = 0; i < 3; i++) {
        if (!(await driver.isKeyboardShown().catch(() => false))) return true
        await browser.hideKeyboard().catch(() => {})
        await browser.pause(600)
        if (!(await driver.isKeyboardShown().catch(() => false))) return true
        await browser.back().catch(() => {})
        await browser.pause(800)
    }
    return !(await driver.isKeyboardShown().catch(() => false))
}

class EditProfilePage {
    get title () { return $('id=title') }
    get ageDropdown () { return $('id=agegroup_dropdown') }
    get submit () { return $('id=submitbutton') }

    // Editable fields (ids confirmed on the live Edit Profile screen).
    get name () { return $('id=nametv') }
    get email () { return $('id=et_email') }
    get gender () { return $('id=genderDropdown') }
    get phone () { return $('id=phonetv') }
    get dob () { return $('id=etDob') }
    get mentorType () { return $('id=mentor_type_dropdown') }
    get mentorName () { return $('id=etMentorName') }
    get zip () { return $('id=zipcodetv') }
    get district () { return $('id=etDistrict') }

    async isLoaded () {
        return this.ageDropdown.isExisting()
    }

    /** Every field's current value, for TC-132 and for safe restore. */
    async readFields () {
        const read = async (el) => (await el.getText().catch(() => '')).trim()
        return {
            title: await read(this.title),
            name: await read(this.name),
            email: await read(this.email),
            gender: await read(this.gender),
            phone: await read(this.phone),
            dob: await read(this.dob),
            ageGroup: await read(this.ageDropdown),
            mentorType: await read(this.mentorType),
            mentorName: await read(this.mentorName),
            zip: await read(this.zip),
            district: await read(this.district),
            submit: await read(this.submit),
        }
    }

    async currentValue () {
        return (await this.ageDropdown.getText()).trim()
    }

    async selectTier (tier) {
        if (!TIERS.includes(tier)) throw new Error(`Unknown tier "${tier}"`)
        const index = TIERS.indexOf(tier)

        await this.ageDropdown.waitForDisplayed({ timeout: 15000 })
        if ((await this.currentValue()).includes(tier)) return true

        await clearBlockingOverlays()
        await hideKeyboardHard()

        const loc = await this.ageDropdown.getLocation()
        const size = await this.ageDropdown.getSize()
        const centreX = loc.x + size.width / 2

        await tapNative(centreX, loc.y + size.height / 2)

        const row = $(`android=new UiSelector().resourceId("android:id/text1").textContains("${tier.trim()}")`)
        try {
            await row.waitForDisplayed({ timeout: 8000 })
            await row.click()
        } catch {
            await tapNative(centreX, loc.y + FIELD_TOP_TO_FIRST_ROW + ROW_HEIGHT * index)
        }
        await browser.pause(1500)

        if (!(await this.currentValue()).includes(tier.trim())) {
            throw new Error(`Could not select Age Group "${tier}" (field reads "${await this.currentValue()}")`)
        }
        return true
    }

    /** Type a value into a field (clears it first). */
    async setField (element, value) {
        await clearBlockingOverlays()
        await element.waitForDisplayed({ timeout: 20000 })
        await element.click()
        await browser.pause(500)
        await element.clearValue().catch(() => {})
        if (value) await element.setValue(value)
        await hideKeyboardHard()
        return this
    }

    /** Put an original value back, so no validation case can leave a change. */
    async restoreField (element, originalValue) {
        try {
            await this.setField(element, originalValue)
        } catch {
            /* restore is best-effort; the summary reports what remains */
        }
    }

    async tapUpdate () {
        await clearBlockingOverlays()
        await hideKeyboardHard()
        const loc = await this.submit.getLocation()
        const size = await this.submit.getSize()
        await tapNative(loc.x + size.width / 2, loc.y + size.height / 2)
        await browser.pause(3000)
    }

    /** Kept for existing callers. */
    async save () {
        return this.tapUpdate()
    }

    /**
     * Any inline validation message currently on screen.
     * The form shows errors as red helper text; a rejected save leaves the screen
     * on Edit Profile, an accepted one may raise an "OTP sent to ..." hint.
     */
    async feedback () {
        const texts = []
        for (const el of await $$('android=new UiSelector().className("android.widget.TextView")')) {
            const t = (await el.getText().catch(() => '')).trim()
            if (!t) continue
            if (/valid|required|enter|invalid|otp sent|must be|wrong|not allowed/i.test(t)) texts.push(t)
        }
        return [...new Set(texts)]
    }

    async stillOnEditProfile () {
        return this.ageDropdown.isExisting()
    }
}

module.exports = new EditProfilePage()
module.exports.TIERS = TIERS