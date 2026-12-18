/**
 * Auth entry screen and the OTP verification screen.
 *
 * Note: browser.hideKeyboard() on UiAutomator2 can fall back to a BACK press when
 * no keyboard is shown, which navigates the app away (it landed on the launcher
 * and made login look like an infinite wait). It is only called when a keyboard is
 * actually visible.
 */
class LoginPage {
    get emailInput () { return $('id=emailInput') }
    get sendOtpButton () { return $('id=sendOtpButton') }
    get otpHeading () { return $(`android=new UiSelector().textContains("OTP Verification")`) }
    get otp1 () { return $('id=et_otp1') }
    get submitButton () { return $('id=submitButton') }

    async isShowing () {
        return (await this.emailInput.isExisting()) || (await this.otp1.isExisting())
    }

    /** Hide the keyboard only if it is really up (see class comment). */
    async hideKeyboardIfShown () {
        const shown = await driver.isKeyboardShown().catch(() => false)
        if (shown) await browser.hideKeyboard().catch(() => {})
        await browser.pause(300)
    }

    /**
     * Type the identifier and request a code, then wait for the OTP screen.
     *
     * The backend throttles repeated OTP requests for the same number, so a tap
     * can silently do nothing. Re-request until the OTP screen appears.
     */
    async requestOtp (identifier, timeoutMs = 120000) {
        await this.emailInput.waitForDisplayed({ timeout: 30000 })
        await this.emailInput.setValue(identifier)
        await this.hideKeyboardIfShown()
        await this.sendOtpButton.click()

        const deadline = Date.now() + timeoutMs
        while (Date.now() < deadline) {
            if (await this.otp1.isExisting()) return
            await browser.pause(8000)
            if (await this.otp1.isExisting()) return
            // Still on the entry screen: try again after the cooldown.
            if (await this.sendOtpButton.isExisting()) {
                await this.sendOtpButton.click().catch(() => {})
            }
        }
        throw new Error(`OTP screen did not appear for ${identifier} within ${timeoutMs}ms`)
    }

    /** The four boxes auto-advance, so one tap plus the 4 digits fills them all. */
    async enterOtp (code) {
        await this.otp1.waitForDisplayed({ timeout: 20000 })
        await this.otp1.click()
        await browser.keys(String(code).split(''))
        await browser.pause(500)
    }

    async submittedOtp () {
        const boxes = [this.otp1, $('id=et_otp2'), $('id=et_otp3'), $('id=et_otp4')]
        const digits = []
        for (const box of boxes) digits.push((await box.getText().catch(() => '')).trim())
        return digits.join('')
    }

    async submit () {
        await this.hideKeyboardIfShown()
        await this.submitButton.click()
    }
}

module.exports = new LoginPage()
