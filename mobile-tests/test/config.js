/**
 * Single source of environment values for the suite.
 * Everything overridable by env var so no device/account is hard-coded twice.
 */
const path = require('node:path')

const root = path.join(__dirname, '..')

module.exports = {
    root,
    appium: {
        host: process.env.APPIUM_HOST || '127.0.0.1',
        port: Number(process.env.APPIUM_PORT || 4723),
        basePath: process.env.APPIUM_BASE_PATH || '/',
    },
    device: {
        name: process.env.ANDROID_DEVICE || 'emulator-5554',
        platformName: 'Android',
    },
    app: {
        package: 'national.digital.library',
        activity: 'national.digital.library.ndlapp.SplashActivity',
    },
    /**
     * noReset is false by default as specified. NO_RESET=1 keeps the signed-in
     * session instead of reinstalling, which avoids an OTP login per spec file.
     */
    noReset: process.env.NO_RESET === '1',
    account: process.env.NDL_TEST_PHONE || '8700628371',
    paths: {
        reports: path.join(root, 'reports'),
        allureResults: path.join(root, 'reports', 'allure-results'),
        screenshots: path.join(root, 'reports', 'screenshots'),
        session: path.join(root, '.session'),
    },
}
