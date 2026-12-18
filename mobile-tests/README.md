# mobile-tests

Appium 4 + WebdriverIO 9 E2E suite for the Rashtriya e-Pustakalaya Android app
(`national.digital.library`, currently NDL.3.5.7).

## Requirements (verified on this machine)

| Tool | Version |
|---|---|
| Node.js | 24.22.3 |
| npm | 11.19.1 |
| JDK | 17.0.21 (`JAVA_HOME` set) |
| Android SDK | platform 37.0, build-tools 36.0.0 |
| Emulator | `Medium_Phone_API_37.0` → `emulator-5554` |
| Appium | 4.1.0 |
| uiautomator2 driver | 10.8.6 |

`appium-doctor` is **not** used: the published `@appium/doctor` package ships without
its `lib/` build output, so it crashes on start. The same checks are covered by the
table above.

## Layout

```
wdio.conf.js                 capabilities, Appium service, Mocha, spec + allure reporters
test/
  config.js                  one place for env values (device, appium port, account, paths)
  data/                      tiers.json, accounts.json, search-terms.json
  fixtures/
    app.js                   requireAuth() / relaunch() / waitForHome()
    tier.js                  withTier(tier, fn) — restores the default tier in a finally
  helpers/
    session.js               OTP login (idempotent, lock-file serialised)
    popups.js                every blocking overlay + isHomeScreen()
    gestures.js              swipes, coordinate taps, shelf collection
    defects.js               known-defect wrapper
    step.js                  step logging that cannot swallow return values
    otp.js                   OTP lookup from the NDL auth API
    testdata.js              profile facts used by specs
  pageobjects/
    base.page.js             overlay-safe tap, waitForLoaded, shelf reading
    components/              bottom-nav.js, overlay-host.js
    *.page.js                one class per screen
  specs/                     smoke.home, expanded.home, tiers, filters
  probes/                    throwaway diagnostics (excluded from `npm test`)
```

## Running

```bash
npm test                   # all 8 specs (~87 automated cases)
```

Per-feature runs (one session each):

| Script | Spec | Cases |
|---|---|---|
| `npm run test:auth` | `home.spec.js` | TC-001, 002, 003, 005, 007, 170, 183 |
| `npm run test:search` | `search.spec.js` | TC-010 – TC-018 |
| `npm run test:filters` | `filters.spec.js` | TC-020 – TC-043, 181, 182 |
| `npm run test:catalogue` | `catalogue.spec.js` | TC-033, 050 – 093 |
| `npm run test:library` | `library.spec.js` | TC-100 – TC-113 |
| `npm run test:account` | `account.spec.js` | TC-120 – TC-151 |
| `npm run test:player` | `player.spec.js` | TC-160 – TC-163 |
| `npm run test:tiers` | `tiers.spec.js` | TC-006, 008, 009, 009b, 139 |

`node scripts/case-coverage.js` regenerates `CASE_COVERAGE.md`, which lists every
case and the spec file implementing it (currently 87/87 Auto cases).

`npm run report` builds the Allure HTML report; `npm run report:open` opens it.

### Reading results

`powershell -ExecutionPolicy Bypass -File scripts\run-specs.ps1` runs every spec in
its own process (so one broken spec cannot block the rest) and writes
`spec-results.txt` with pass/fail/skip per spec. Logs land in `logs/<spec>.txt`.

To see *which* cases failed and why, without reading megabytes of driver noise:

```bash
node scripts/failures.js logs/filters.txt
node scripts/failures.js logs/home.txt logs/player.txt
```

Keep the app's login between runs (avoids an OTP per session):

```powershell
$env:NO_RESET=1; npm test
```

`noReset: false` (the default) reinstalls the app, so each session logs in again.

## Fixtures

**Login** — `requireAuth()` is the single entry point. It signs in only if needed,
then leaves the app on Home with overlays cleared. `session.js` taps "Send OTP"
once and then asks the backend for the current code, so the server's ~1 min
throttle cannot wedge a run. A lock file serialises logins across sessions.

**Tiers** — never change the tier with `afterEach`. It is skipped when a test
crashes and strands the account on another tier. Use:

```js
await withTier('3 to 8 Years', async () => {
    // assertions
})   // restores 8 to 11 Years in a finally, even on failure
```

## Known defects

Cases asserting a documented bug carry a `[known-defect:key]` tag and wrap their
body in `knownDefect(this, ...)`:

- assertion fails → reported **pending** (the bug reproduced)
- assertion passes → test **fails** telling you to remove the tag (stale tag)
- missing element / navigation error → **rethrows**, because that is a broken
  locator, not a reproduced bug

## App quirks worth knowing

- `id=search_bar` exists on **listing screens too**. Home is "search bar **and** no
  `id=toolbar`". Using the search bar alone made the suite think it was already on
  Home while sitting in a listing.
- The bottom nav bar does **not** exist on listings or detail screens.
- `browser.hideKeyboard()` can press BACK and leave the app when no keyboard is
  shown — only call it when the keyboard is actually visible.
- The Age Group dropdown opens a popup that is **invisible to Appium's page
  source**, so it must be tapped once and the option selected by row position.
- `.click()` is unreliable on several TextViews here; the native UiAutomator click
  (`tapNative`) is the dependable path.
- Shelf names *and* counts are server-driven. Never hard-code a count.

## Environment problems seen (not app bugs)

- `uiautomator dump` failing with exit 137 / `UiAutomation not connected` means the
  emulator's accessibility service died. Cold-boot with
  `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load`.

## Status

All **87 Auto cases** from `test_cases.md` have automation code (see
`CASE_COVERAGE.md`). Covered is not the same as passing — run the suite for that.

| Spec | Cases | Notes |
|---|---|---|
| `home.spec.js` | 7 | Home, navigation, pop-up |
| `search.spec.js` | 8 | global search incl. boundary/negative |
| `filters.spec.js` | 26 | sheet, presets, section-scoped facets |
| `catalogue.spec.js` | 21 | listings, landings, in-list search, book detail |
| `library.spec.js` | 6 | Meri Pustake, Snapshots |
| `account.spec.js` | 16 | Rewards, Profile, Edit Profile validation, drawer |
| `player.spec.js` | 4 | ReadSmart player |
| `tiers.spec.js` | 5 | age-tier visibility |

Expect real failures, because several cases assert behaviour the app does not have:

- **Languages preset** is `Hindi` only, not the six profile languages (TC-020/028).
- **Reset All** closes the sheet instead of clearing it (TC-024).
- **Filter sheet options** reuse one id (`cbOption`) and reorder after selection
  (TC-042/182).
- **Age Group changes do not persist** — see the blocker below (TC-006/008/009b/139).

**Open blocker:** changing the Age Group does not persist. The pick lands and
Update fires a Toast, but the profile keeps its old tier after a relaunch, via
Appium *and* raw adb. `genderDropdown` and `mentor_type_dropdown` are empty, which
looks like a required-field validation failure. Filling them would mean writing
profile fields outside the "only Age Group" rule, so that decision is pending.
