/**
 * OTP retrieval for the sign-in flow.
 *
 * The NDL backend exposes the current OTP for an identifier:
 *   GET https://ndl.education.gov.in/apis/api/v1/auth/get-otp?email_or_phone=<x>
 * This is the same endpoint the web QA suite uses (login.page.js#fetchOtp).
 * It always returns the newest code, so call it *after* tapping "Send OTP".
 */
const OTP_URL = 'https://ndl.education.gov.in/apis/api/v1/auth/get-otp'

async function fetchOtp (identifier, { retries = 6, delayMs = 2000 } = {}) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        const res = await fetch(`${OTP_URL}?email_or_phone=${encodeURIComponent(identifier)}`, {
            headers: { accept: 'application/json' },
        })
        const body = await res.json().catch(() => ({}))
        const code = body?.otp?.otp_code
        if (res.ok && body.success && code) return String(code)
        await new Promise((r) => setTimeout(r, delayMs))
    }
    throw new Error(`Could not fetch an OTP for ${identifier} from ${OTP_URL}`)
}

module.exports = { fetchOtp }
