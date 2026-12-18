const path = require('node:path')
const config = require('./test/config')

exports.config = {
    runner: 'local',
    hostname: config.appium.host,
    port: config.appium.port,

    specs: ['./test/specs/**/*.js'],
    // Probes are throwaway diagnostics, never part of a run.
    exclude: ['./test/probes/**/*.js'],

    maxInstances: 1,
    capabilities: [{
        // Per-capability limit as well as the launcher-wide one: WDIO otherwise
        // starts a second worker for the next spec while the first is still
        // running, and two sessions on one emulator fight over UiAutomation.
        maxInstances: 1,
        platformName: config.device.platformName,
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': config.device.name,
        'appium:appPackage': config.app.package,
        'appium:appActivity': config.app.activity,
        'appium:noReset': config.noReset,
        'appium:newCommandTimeout': 240,
    }],

    logLevel: process.env.WDIO_LOG_LEVEL || 'info',
    waitforTimeout: 20000,
    connectionRetryTimeout: 180000,
    connectionRetryCount: 2,

    services: [[
        'appium',
        {
            command: 'appium',
            args: { address: config.appium.host, port: config.appium.port, basePath: config.appium.basePath },
        },
    ]],

    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 180000,
    },

    reporters: [
        'spec',
        ['allure', {
            outputDir: config.paths.allureResults,
            disableWebdriverStepsReporting: true,
            disableWebdriverScreenshotsReporting: false,
        }],
    ],

    /** Screenshot every failure into the Allure report. */
    afterTest: async function (test, context, { error }) {
        if (!error) return
        const stamp = (test.title || 'failed').replace(/[^a-z0-9]+/gi, '_').slice(0, 60)
        const target = path.join(config.paths.screenshots, `${stamp}.png`)
        await browser.saveScreenshot(target).catch(() => {})
        try {
            const allure = require('@wdio/allure-reporter').default
            allure.addAttachment('failure screenshot', await browser.takeScreenshot(), 'image/png')
        } catch { /* reporting is best-effort */ }
    },
}
