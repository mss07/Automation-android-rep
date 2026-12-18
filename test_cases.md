# Test Cases — Rashtriya e-Pustakalaya (Android)

**Source:** `exploration_report.md` (element catalog, requirement mapping against the product spec docx, issues 1-19) plus `age_tier_report.md` (2026-12-15 tier verification).
**App:** `national.digital.library` NDL.3.5.7 · emulator `emulator-5554` · Automation: WebdriverIO + Appium UiAutomator2 (`wdio.conf.js`).

## Conventions

- **Priority:** P0 = blocks a core flow / data correctness, P1 = important regression, P2 = secondary or defensive.
- **Type:** positive / negative / boundary / regression.
- **Automation:** `Auto` = safe to automate with the locators in the report; `Hybrid` = automate but with values/counts that must be read from the environment; `Manual` = destructive, external, profile-changing, network-condition or backend-dependent.
- Every step carries its own expected result; a case fails on the first mismatch.
- Locators use the report’s ids. All ids below are prefixed with `national.digital.library:id/` unless the report says otherwise.
- Known defects are referenced by report issue number; a case whose expectation is marked *known defect* currently fails on purpose and should be kept as a failing reference test.

## Baseline test data (from the report)

| Item | Value |
|---|---|
| Profile | Meharpreet Singh, Age Group **8 to 11 Years** |
| Profile languages | English, Assamese, Bodo, Dogri, Gujarati, Kannada (6) |
| Observed sheet preset (defect) | Age 8 to 11 · Languages Assamese + English · Genres Collaborative Literature + Fiction |
| Search terms | `the` (3), `th` (2), `@#$`, `zzqqxxwwvv`, `space`, `Exam` |
| Books | The Tragedy of Hamlet (English), The Canterbury Tales, कहानी दो कुत्तों की (Hindi), ಗೀಜನ ಹಕ್ಕಿಯ ಗೂಡು (Kannada), ভাল বন্ধুসকল (Bengali) |
| Sections | Live names/counts at 8-11 on 2026-12-15: Popular Books (100), Books by Language (21), Newly Added (27), Books by Genre (16), कविताएँ (288), Books by Age Group (4), ReadSmart (24), Books by Authors (95), Exam Warriors (14), Rhymes Corner (36), Books by Publisher (22), Learn a New Languages (119). Counts drift — read them live. |
| Landing samples | English (583), Hindi (389) … Kashmiri (4); Fiction (177); 3 to 8 Years; A. A. Milne (1 book); ACK - Amar Chitra Katha (122) |
| Empty state | `Books are not available!` / `Currently, book are not available. Try again later.` + `Refresh` |

**Coverage:** 113 cases — 9 P0, 65 P1, 39 P2 · 51 Positive, 28 Regression, 16 Negative, 18 Boundary · 87 Auto, 8 Hybrid, 18 Manual

### TC-001 — Cold start lands on Home without a login wall

**Priority:** P0 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** App installed (NDL.3.5.7); device online; profile already signed in
- **Test data:** None
- **Notes:** Observed in the 2026-12-10 pass.

| # | Step | Expected result |
|---|---|---|
| 1 | Force-stop and launch the app, wait for the splash to finish | Foreground activity is national.digital.library.ndlapp.HomeActivity; no login/OTP/CAPTCHA screen appears |
| 2 | Dismiss the "Your Selected Book Languages" pop-up with system Back, then dismiss the "Notification Permission Required" dialog with Cancel | Dialog closes; the app remains on Home and does not crash |
| 3 | Read the header and first shelf | Greeting shows the profile name; shelf "Popular Books (100)" with a "View All" link is visible |
| 4 | Check the bottom navigation | Tabs Home, Meri Pustake, Snapshots, Rewards, Profile are all visible; Home is selected |

**Locators:** id/app_name_tv_1, id/navigation_home, id/title

### TC-002 — Home shows every shelf required for the active age tier

**Priority:** P0 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Profile Age Group = 8 to 11 Years
- **Test data:** Age tier 8-11
- **Notes:** Verified 2026-12-15 at NDL.3.5.7. Counts drift between sessions (server-driven) — match shelf names, treat counts as live data. Shelf titles are repeated id/title nodes.

| # | Step | Expected result |
|---|---|---|
| 1 | Dismiss the "Your Selected Book Languages" pop-up (cross icon) and the notification alert (Cancel) | Home is interactive; a shelf title in id/title is readable |
| 2 | Scroll Home from top to the last shelf | Shelf titles seen: Popular Books (100), Books by Language (21), Newly Added Books (27), Books by Genre (16), कविताएँ (288), Books by Age Group (4), ReadSmart - Animated Books & Quiz (24), Books by Authors (95), Exam Warriors – A Journey to Stress-Free Exams (14), Rhymes Corner (36), Books by Publisher (22), Learn a New Languages (119) |
| 3 | Compare against spec §2 for 8-11 Years | All 12 shelves are present; ReadSmart, Rhymes Corner and Exam Warriors are visible at this tier |

**Locators:** id/title, id/view_more

### TC-003 — Bottom navigation switches between the five tabs

**Priority:** P0 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Meri Pustake | Meri Pustake screen shows with id/search_bar and saved-book cards id/cv_main |
| 2 | Tap Snapshots | Snapshots screen shows id/tvYearHeader (or the loading text first) and event cards id/cardView |
| 3 | Tap Rewards | Rewards screen shows id/rewardText, id/minutes and id/tv_total_badge |
| 4 | Tap Profile | Profile screen shows id/text_username and id/age_group |
| 5 | Tap Home | Home returns with the Popular Books shelf visible; no crash on any switch |

**Locators:** content-desc Home / Meri Pustake / Snapshots / Rewards / Profile (+ id/navigation_home etc.)

### TC-004 — Sections render at least 10 items where the catalogue allows

**Priority:** P1 · **Type:** Positive · **Automation:** Hybrid

- **Preconditions:** Profile Age Group = 8 to 11 Years
- **Test data:** Popular, Newly Added, Kavitaye, ReadSmart, Rhymes, Exam Warriors, Learn New Language
- **Notes:** Count from the grid; paginated lists need one scroll before counting.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Popular Books → View All and count book cards | At least 10 cards rendered in id/recyclerview |
| 2 | Repeat for Newly Added, Kavitaye, ReadSmart, Rhymes Corner, Exam Warriors and Learn New Language | Each listing renders at least 10 book cards (spec §4 Catalog Threshold) |

**Locators:** id/recyclerview, id/click_button

### TC-005 — Exam Warriors shelf is visible at the 8-11 tier

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Profile Age Group = 8 to 11 Years
- **Test data:** Age tier 8-11
- **Notes:** Spec §2 marks Exam Warriors as visible for 8-11; this replaced the old requirement.

| # | Step | Expected result |
|---|---|---|
| 1 | Scroll Home to the Exam Warriors shelf | Title reads "Exam Warriors – A Journey to Stress-Free Exams (14)" |
| 2 | Tap its View All | Listing opens (toolbar content-desc "Navigate up") with tabs EBOOKS and ANIMATED BOOKS |

**Locators:** id/title, id/view_more

### TC-006 — Exam Warriors shelf is hidden below 8 Years

**Priority:** P1 · **Type:** Regression · **Automation:** Manual

- **Preconditions:** Profile Age Group changed to 3 to 8 Years (Profile → Edit Profile)
- **Test data:** Age tier 3-8
- **Notes:** Requires editing profile data — use a test account. ReadSmart/Rhymes must stay visible in the same pass.

| # | Step | Expected result |
|---|---|---|
| 1 | Set the profile age group to 3 to 8 Years and reopen Home | Home reloads without a crash |
| 2 | Scroll the whole Home shelf list | No shelf whose title starts with "Exam Warriors" exists |

**Locators:** id/title

### TC-007 — ReadSmart and Rhymes Corner are visible at the 8-11 tier

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Profile Age Group = 8 to 11 Years
- **Test data:** Age tier 8-11
- **Notes:** Verified 2026-12-15 at 8-11: both shelves present (Rhymes count was 36 in that pass, 42 earlier — server-driven).

| # | Step | Expected result |
|---|---|---|
| 1 | Scroll Home | Shelf "ReadSmart - Animated Books & Quiz (24)" is present |
| 2 | Continue scrolling | Shelf "Rhymes Corner (36)" is present |

**Locators:** id/title

### TC-008 — ReadSmart and Rhymes Corner are hidden at 11-14 Years and Young Adults

**Priority:** P1 · **Type:** Regression · **Automation:** Manual

- **Preconditions:** Profile Age Group changed to 11 to 14 Years, then Young Adults
- **Test data:** Age tiers 11-14 and Young Adults
- **Notes:** Profile edit required; restore the profile afterwards.

| # | Step | Expected result |
|---|---|---|
| 1 | Set the profile age to 11 to 14 Years and reopen Home | Home reloads; Exam Warriors is still visible |
| 2 | Scroll the whole shelf list | Neither "ReadSmart" nor "Rhymes Corner" shelf exists |
| 3 | Repeat for Young Adults | Neither "ReadSmart" nor "Rhymes Corner" shelf exists |

**Locators:** id/title

### TC-009 — Kavitaye shelf is present at every age tier

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Profile Age Group = 8 to 11 Years, then change it per tier
- **Test data:** Age tiers 3-8, 8-11, 11-14, Young Adults
- **Notes:** Verified 2026-12-15: the shelf is present at all tiers but is localised — "कविताएँ" only at 8-11, "Poems / Poetry collection" at 3-8, 11-14 and Young Adults. Do NOT match on "कविताएँ" alone.

| # | Step | Expected result |
|---|---|---|
| 1 | At 8 to 11 Years scroll Home to the Kavitaye position | Shelf reads "कविताएँ (288)" and sits between Books by Genre and Books by Age Group |
| 2 | Set the profile to 3 to 8 Years and scroll Home | A shelf is present in the same position, but its title is "Poems / Poetry collection (288)" (observed 2026-12-15) |
| 3 | Repeat for 11 to 14 Years and Young Adults | Each tier shows "Poems / Poetry collection (288)" in the same position |
| 4 | Locate the shelf without text matching (e.g. by position/count) | The same section is found at all four tiers |

**Locators:** id/title (text differs by tier)

### TC-009b — Kavitaye shelf title is consistent across age tiers

**Priority:** P2 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** Profile can be switched between tiers
- **Test data:** 3 to 8 Years / 11 to 14 Years / Young Adults vs 8 to 11 Years
- **Notes:** Known defect (2026-12-15): the app shows "Poems / Poetry collection" at every tier except 8-11. Flag as a product decision or fix; the test documents the inconsistency.

| # | Step | Expected result |
|---|---|---|
| 1 | Note the Kavitaye shelf title at 8 to 11 Years | "कविताएँ" |
| 2 | Switch to 3 to 8 Years and note the title in the same position | The title should be the same "कविताएँ" |
| 3 | Switch to 11 to 14 Years and Young Adults | The title should still be "कविताएँ" |

**Locators:** id/title

### TC-010 — Global search with exactly 3 characters returns results

**Priority:** P0 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** Query: "the"
- **Notes:** The field must be focused before adb text input reaches it.

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the Home search field (id/search_bar) then tap the field on the search screen | Search screen opens with content-desc "Back", id/search_bar and content-desc "Filter" |
| 2 | Type "the" and press Enter | The field shows "the" |
| 3 | Wait for results | Results grid shows books including "The Tragedy of Hamlet" and "The Canterbury Tales" with authors; no error text |

**Locators:** id/search_bar, content-desc Back (id/img_back), id/bookname, id/authorname

### TC-011 — Global search does not run below 3 characters

**Priority:** P1 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** Query: "th" (2 characters)
- **Notes:** Known defect: on 2026-12-10 the app returned full results for "th" (report §D, issue list). Keep as failing reference.

| # | Step | Expected result |
|---|---|---|
| 1 | Open search, type "th" and press Enter | Field shows "th" |
| 2 | Observe the screen | No search is executed; the screen shows a validation/instruction state (expected per spec §4 "minimum 3 characters") |

**Locators:** id/search_bar, id/bookname

### TC-012 — Global search with empty input

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** Query: "" (submit with nothing typed)
- **Notes:** Empty-state wording for search was never observed in the report — log the actual text if different.

| # | Step | Expected result |
|---|---|---|
| 1 | Open search and press Enter without typing | The screen does not crash |
| 2 | Observe the screen | No result grid is produced; the app stays on the search/home state with the placeholder visible |

**Locators:** id/search_bar

### TC-013 — Global search with special characters

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** Query: "@#$"

| # | Step | Expected result |
|---|---|---|
| 1 | Open search, type "@#$" and press Enter | Field shows "@#$" |
| 2 | Observe the screen | The app does not crash and does not log an ANR; a result list or a no-result message is shown |

**Locators:** id/search_bar

### TC-014 — Global search with no matches shows a no-result state

**Priority:** P1 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** Query: "zzqqxxwwvv" (10 character nonsense string)
- **Notes:** Exact wording of the search no-result state is not in the report — record it when automating.

| # | Step | Expected result |
|---|---|---|
| 1 | Open search, type "zzqqxxwwvv" and press Enter | Field shows the string |
| 2 | Observe the screen | No book cards are rendered; an explicit empty/no-result message is shown (no stale grid from a previous query) |

**Locators:** id/search_bar

### TC-015 — Global search ignores the profile language and age filters

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Profile languages = English, Assamese, Bodo, Dogri, Gujarati, Kannada; age = 8 to 11 Years
- **Test data:** Query: "the"

| # | Step | Expected result |
|---|---|---|
| 1 | Search "the" and read the result titles | Results include books outside the profile languages, e.g. Kannada "ಗೀಜನ ಹಕ್ಕಿಯ ಗೂಡು" and Hindi "कहानी दो कुत्तों की" (spec §4 Global Search) |

**Locators:** id/search_bar, id/bookname

### TC-016 — A search result opens Book Detail and Back returns to the results

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Search results for "the" are on screen
- **Test data:** Any result card

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the "The Tragedy of Hamlet" card | Book Detail opens: id/bookTitle = "The Tragedy of Hamlet" |
| 2 | Tap content-desc "Navigate up" | Search results for "the" are shown again with the same query in id/search_bar |
| 3 | Press system Back | Returns to Home; no crash |

**Locators:** id/click_button, id/bookname, content-desc Navigate up (Book Detail)

### TC-017 — Global search with whitespace-only / padded input

**Priority:** P2 · **Type:** Boundary · **Automation:** Manual

- **Preconditions:** App on Home
- **Test data:** Queries: "   " (3 spaces) and " the " (padded "the")
- **Notes:** Not covered in exploration — expectation follows the general input rule; confirm with the product owner (open question 3).

| # | Step | Expected result |
|---|---|---|
| 1 | Submit "   " (3 spaces) | Query is treated as empty/trimmed; no crash and no meaningless result grid |
| 2 | Submit " the " (padded) | The same results as "the" are returned (leading/trailing spaces trimmed) |

**Locators:** id/search_bar

### TC-018 — Global search accepts a maximum-length query

**Priority:** P2 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** Query: 100-character string of "a"
- **Notes:** Maximum length is not documented in the report (open question 6).

| # | Step | Expected result |
|---|---|---|
| 1 | Type or paste 100 characters into id/search_bar and press Enter | The field shows the query (or truncates at a documented maximum) without freezing |
| 2 | Read the result area | No crash and no ANR; either results or the no-result state is shown |
| 3 | Press Back | Returns to Home with the field reset or preserved, consistently |

**Locators:** id/search_bar

### TC-020 — Popular Books sheet has the required categories and profile defaults

**Priority:** P0 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Profile: age 8 to 11 Years, languages English + Assamese (+4 more)
- **Test data:** Section: Popular Books → View All
- **Notes:** Current app presets a fixed set (Assamese+English, Collaborative Literature+Fiction) in every section — issues 13/14.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Popular Books → View All and tap the filter icon | Sheet opens with header id/tvFilterHeaderLeft = "Book Filter" |
| 2 | Read the category list | Categories are Age Group, Languages, Genres, and the Book Type category (report labels it "Audio books") |
| 3 | Expand Age Group | Exactly one option is checked and it equals the profile age group "8 to 11 Years" |
| 4 | Expand Languages | Checked options equal the profile languages — report shows only Assamese + English instead of all six (defect) |

**Locators:** content-desc Filter / id/img_filter, id/tvCategoryName, id/tvSelectedCount, id/cbOption, id/tvOption

### TC-021 — Filtering one language returns only that language

**Priority:** P0 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Popular Books → View All; sheet open with a clean selection
- **Test data:** Language = English
- **Notes:** Report issue 2: ReadSmart/Rhymes returned Hindi/Bilingual/Urdu items with English selected — the same check must include those sections.

| # | Step | Expected result |
|---|---|---|
| 1 | Expand Languages, check only "English" | Languages count (id/tvSelectedCount) shows 1; the row is checked |
| 2 | Tap Apply (id/btnApply) | The sheet closes and the grid shows books (or the section empty state) |
| 3 | Open 3 results and read Language on Book Detail | id/language = "English" for all three |
| 4 | Open the same filter sheet again | The sheet still shows Languages = 1 (English) |

**Locators:** id/tvCategoryName, id/cbOption, id/tvOption, id/btnApply, id/bookname, id/language

### TC-022 — Combined facets narrow the list consistently

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Any book list
- **Test data:** Language = English, Age Group = 8 to 11 Years, Genre = Fiction

| # | Step | Expected result |
|---|---|---|
| 1 | Check English in Languages | Languages count = 1 |
| 2 | Check "8 to 11 Years" in Age Group | Age Group count = 1 |
| 3 | Check "Fiction" in Genres | Genres count = 1 |
| 4 | Tap Apply and open 3 books | Every opened book matches all three facets (language English, age 8 to 11, genre Fiction) |

**Locators:** id/cbOption, id/btnApply, id/bookname, id/authorname

### TC-023 — Filter selections do not leak into another section

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Two different sections, e.g. Popular Books and Books by Genre → Fiction
- **Test data:** Language = English in section A

| # | Step | Expected result |
|---|---|---|
| 1 | Apply Languages = English in Popular Books | Popular list is filtered; filter icon shows the applied state |
| 2 | Go Home and open Books by Genre → Fiction → filter | The sheet opens with only the section defaults (spec §3: None for this listing) |
| 3 | Read the counts | No count carries over from Popular Books (report issue 1 says it currently does) |

**Locators:** id/tvSelectedCount, id/cbOption, id/img_filter

### TC-024 — Reset All clears the selection

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Any filter sheet with at least one option checked
- **Test data:** None
- **Notes:** Known defect: Reset All currently closes the sheet and clears nothing — issue 14.

| # | Step | Expected result |
|---|---|---|
| 1 | Check two options in Languages | Count = 2 |
| 2 | Tap Reset All (id/btnCancel) | All counts return to 0/empty and no option is checked in any category, and the sheet stays open |
| 3 | Tap Apply | The list returns to the section base state (for Books by Language the fixed language is still applied) |

**Locators:** id/btnCancel (reset), id/tvSelectedCount, id/btnApply, id/cbOption

### TC-025 — Apply refreshes the grid immediately

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Books by Genre → Fiction with a filter change pending
- **Test data:** Languages = Hindi
- **Notes:** Known defect: report issue 4 — the grid stayed stale until the screen was re-entered.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the sheet in Books by Genre → Fiction | Current results are visible behind the sheet |
| 2 | Check Languages = Hindi and tap Apply | The sheet closes |
| 3 | Read the grid without leaving the screen | The grid reloads immediately with Hindi results (no stale Fiction grid) |
| 4 | Open the first book | id/language = "Hindi" |

**Locators:** id/cbOption, id/btnApply, id/bookname, id/language

### TC-026 — An impossible facet combination shows the empty state

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** A narrow section, e.g. Books by Language → Bilingual
- **Test data:** Language = English (if no Bilingual English book exists)

| # | Step | Expected result |
|---|---|---|
| 1 | Check an option that yields no results | Count reflects the selection |
| 2 | Tap Apply | No stale book cards remain |
| 3 | Read the screen | Empty state text "Books are not available!" and "Currently, book are not available. Try again later." with a Refresh control |

**Locators:** id/cbOption, id/btnApply, id/search_bar

### TC-027 — Select All selects every option of a category

**Priority:** P2 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Any filter sheet
- **Test data:** Category: Languages

| # | Step | Expected result |
|---|---|---|
| 1 | Expand Languages and tap Select All (id/cbSelectAll) | Every cbOption in the list is checked |
| 2 | Read the count | The count equals the number of options rendered |
| 3 | Tap Select All again | Every option is unchecked and the count returns to 0/empty |

**Locators:** id/cbSelectAll, id/cbOption, id/tvSelectedCount

### TC-028 — Preset selections must not survive an app restart

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Sheet presets recorded, then app force-stopped
- **Test data:** None
- **Notes:** Known defect: the same non-profile preset comes back in every section after a restart — issue 13.

| # | Step | Expected result |
|---|---|---|
| 1 | Record the presets in Popular Books filter | Counts are read, e.g. Age 1 / Languages 2 / Genres 2 |
| 2 | Force-stop the app, relaunch, open Popular Books → filter | Counts match the profile defaults only (age + profile languages, nothing else) |
| 3 | Compare with the values recorded before the restart | No stale, non-profile selection reappears |

**Locators:** id/tvSelectedCount, id/cbOption

### TC-029 — Book Type filter offers both Audio and Animation

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Any sheet that must show Book Type: Popular, Newly Added, Language, Genre, Age Group, Authors, Publisher, ReadSmart, Rhymes, Global Search
- **Test data:** Category: Book Type
- **Notes:** Known defect: the app only has one option, "Audio Books", and no Animation anywhere — issue 16.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the sheet and expand the Book Type category | The category exists (report: app shows "Audio books") |
| 2 | Read the options | Both "Audio" and "Animation" options are listed (spec §3) |

**Locators:** id/tvCategoryName, id/cbOption, id/tvOption

### TC-030 — Animated filter returns only animated books

**Priority:** P2 · **Type:** Positive · **Automation:** Manual

- **Preconditions:** Book Type → Animation exists (see TC-029)
- **Test data:** Animation selected
- **Notes:** Blocked until TC-029 passes; blocked cases must be recorded, not skipped silently.

| # | Step | Expected result |
|---|---|---|
| 1 | Select Animation under Book Type and Apply | Sheet closes and the list reloads |
| 2 | Open 3 results | Each book is animated (e.g. ReadSmart content); no static-only book appears |

**Locators:** id/cbOption, id/btnApply, id/bookname

### TC-031 — Kavitaye filter sheet is Language-only and section-scoped

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Kavitaye → View All
- **Test data:** None
- **Notes:** Known defect: the sheet shows Age Group, Languages, Genres and Audio books, presets 1/2/2, and lists 28 languages (the whole app list) — issues 16/§E.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the filter sheet | Only a Languages category is offered (spec §3 field rule) |
| 2 | Expand Languages and scroll to the end of the option list | The list contains only languages that exist in the Kavitaye section |
| 3 | Read the counts on opening | Nothing is preselected (spec §3: defaults = None) |

**Locators:** id/tvCategoryName, id/cbOption, id/tvOption

### TC-032 — Exam Warriors sheet is Language-only with the section languages

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Exam Warriors → View All (profile age 8 to 11 Years)
- **Test data:** None
- **Notes:** Report 2026-12-10: the language list is correct; the preset is Assamese+English, not the full profile.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the filter sheet | Only a Languages category is offered; no Genre filtering (spec §4) |
| 2 | Expand Languages and scroll to the end | Exactly the 13 languages that occur in the section are listed (Assamese, English, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, Urdu) |
| 3 | Read the checked options | Only the profile language(s) are preselected (spec §1: profile language) |

**Locators:** id/tvCategoryName, id/tvOption, content-desc Filter

### TC-033 — Learn New Language has no filter control

**Priority:** P0 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** Learn New Language → View All (toolbar title reads "Learn New Languages")
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Open the listing and inspect the toolbar | No ImageView with content-desc "Filter" and no id/img_filter exists |
| 2 | Swipe the page and re-check | No filter entry point appears |

**Locators:** id/search_bar, content-desc Filter, id/img_filter

### TC-034 — Books by Language listing hides the Languages filter

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Books by Language → tap English
- **Test data:** Fixed language: English

| # | Step | Expected result |
|---|---|---|
| 1 | Open the filter sheet | Categories are Age Group, Genres and Book Type/Audio books |
| 2 | Look for a Languages category | No Languages category is present (spec §3 rule) |

**Locators:** id/tvCategoryName

### TC-035 — Books by Genre listing hides the Genres filter

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Books by Genre → tap Fiction
- **Test data:** Fixed genre: Fiction

| # | Step | Expected result |
|---|---|---|
| 1 | Open the filter sheet | Categories are Age Group, Languages and Book Type/Audio books |
| 2 | Look for a Genres category | No Genres category is present |

**Locators:** id/tvCategoryName

### TC-036 — Books by Age Group listing hides the Age Group filter

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Books by Age Group → tap 3 to 8 Years
- **Test data:** Fixed age tier

| # | Step | Expected result |
|---|---|---|
| 1 | Open the filter sheet | Categories are Languages, Genres and Book Type/Audio books |
| 2 | Look for an Age Group category | No Age Group category is present |

**Locators:** id/tvCategoryName

### TC-037 — ReadSmart sheet matches the spec (no Genres, Book Type, no defaults)

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** ReadSmart → View All at 8 to 11 Years
- **Test data:** Age is fixed 3-11 by the section
- **Notes:** Known defect: the app offers Age Group and Genres and pre-selects 1/2/2 — issue 16b.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the filter sheet | No Age Group and no Genres category is offered |
| 2 | Read the categories | Languages and Book Type are offered |
| 3 | Read the counts | No option is preselected (spec §3: None) |

**Locators:** id/tvCategoryName, id/tvSelectedCount

### TC-038 — Rhymes Corner applies a language-only default

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Rhymes Corner → View All at 8 to 11 Years
- **Test data:** None
- **Notes:** Known defect: the shared preset (Age 8-11, Assamese+English, 2 genres) is applied — issue 16b.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the filter sheet | No Age Group category is offered (age fixed 3-8) and Genres is fixed to rhymes |
| 2 | Read the checked options | Only Languages is preselected, with the profile language(s) (spec §1) |
| 3 | Read the language counts | The number of checked languages equals the profile language count |

**Locators:** id/tvCategoryName, id/tvSelectedCount, id/cbOption

### TC-039 — Global Search sheet has all filters, Book Type, and nothing preselected

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Search results for "the" on screen
- **Test data:** None
- **Notes:** Known defect: presets are applied and Animation is missing — issues 18/16.

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the filter icon on the results screen | Sheet opens with Age Group, Languages, Genres and Book Type |
| 2 | Read the counts | Every count is 0/empty (spec §3: no defaults) |

**Locators:** content-desc Filter / id/img_filter, id/tvCategoryName, id/tvSelectedCount

### TC-040 — Author book listing keeps the full sheet with profile defaults

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Books by Authors → A. A. Milne → Explore Reads
- **Test data:** Author listing for A. A. Milne
- **Notes:** The filter icon on this screen carries content-desc "audio" instead of "Filter" — issue 17 (see TC-181).

| # | Step | Expected result |
|---|---|---|
| 1 | Open the Author listing and tap the filter icon | Sheet opens with Age Group, Languages, Genres and Book Type |
| 2 | Read the counts | Age = 1 (profile age) and Languages = the profile languages (spec §1 Decision) |

**Locators:** id/btn_explore, id/img_filter, id/tvCategoryName, id/tvSelectedCount

### TC-041 — Publisher book listing keeps the full sheet with profile defaults

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Books by Publisher → ACK - Amar Chitra Katha
- **Test data:** Publisher listing

| # | Step | Expected result |
|---|---|---|
| 1 | Open the Publisher listing and tap the filter icon | Sheet opens with all four categories |
| 2 | Read the counts | Age = 1 (profile age) and Languages = the profile languages (spec §1 Decision) |

**Locators:** id/cv_parent, id/img_filter, id/tvCategoryName, id/tvSelectedCount

### TC-042 — Filter options are readable by automation without guessing position

**Priority:** P2 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Any filter sheet
- **Test data:** Category: Languages
- **Notes:** Known limitation: options are only present for the expanded category and the list reorders after selection — issue 12/report catalog.

| # | Step | Expected result |
|---|---|---|
| 1 | Expand Languages | Only that category renders cbOption/tvOption nodes; every option has a stable id or the label exposes the checked state |
| 2 | Select the third option | The list order does not change after selection, or the selection is identified by label rather than index |

**Locators:** id/tvCategoryName, id/tvOption, id/cbOption

### TC-043 — Filter selections observable on the list screen after Apply

**Priority:** P2 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Any filtered list
- **Test data:** Languages = English
- **Notes:** No filter-summary chip exists on the list screen (report locator improvement 7).

| # | Step | Expected result |
|---|---|---|
| 1 | Apply Languages = English | Sheet closes and the list reloads |
| 2 | Reopen the sheet | Languages still shows 1 selected — the applied state is persisted for this list |

**Locators:** content-desc Filter, id/img_filter, id/bookname

### TC-050 — Newly Added Books is strictly newest first

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Newly Added Books → View All
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Open the listing | First cards are the newest additions seen on 2026-12-10: "The Tragedy of Hamlet", "The Canterbury Tales", "Time Management is Life Management" |
| 2 | Scroll down and read the next rows | Order remains chronological by added date; no random re-ordering on re-entering the list |

**Locators:** id/bookname, id/recyclerview

### TC-051 — No Exam Warriors book appears in Newly Added Books

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Newly Added Books → View All
- **Test data:** In-list query: "Exam"

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the in-list search, type "Exam" and press Enter | Field shows "Exam" |
| 2 | Read the result area | Empty state "Books are not available!" / "Currently, book are not available. Try again later." is shown — no Exam Warriors book is listed |

**Locators:** id/search_bar, id/bookname

### TC-052 — Newly Added Books only covers the last 90 days

**Priority:** P2 · **Type:** Boundary · **Automation:** Manual

- **Preconditions:** Access to the book "year/added date" metadata or the backend
- **Test data:** Section: Newly Added Books
- **Notes:** Server-side window; Book Detail exposes id/year but not the added date — needs data access.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Newly Added Books and open the oldest visible item | Book Detail opens with a year/date value |
| 2 | Compare the added date with today | Insertion date is within the last 90 days (spec §4) |

**Locators:** id/bookname

### TC-053 — Books by Language lists every supported language with counts

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Home → Books by Language → View All
- **Test data:** Profile has 6 languages
- **Notes:** Verified 2026-12-15. The tile count varies by tier (20 at 3-8, 21 at 8-11, 22 at 11-14 and YA) — assert "every supported language is present", not a fixed 21.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the landing and scroll to the last card | Every supported language is listed (21 cards at 8-11; 22 at 11-14 and Young Adults on 2026-12-15) |
| 2 | Read the first and last cards | Cards include English (583), Hindi (389), … Sindhi (5), Bilingual (4), Kashmiri (4) — counts are live data |
| 3 | Check languages the profile does not use | Languages such as Marathi, Odia, Urdu, Nepali, Tamil are listed (spec §4) |

**Locators:** id/lang_card, id/cat_name, id/loc_name, id/book_count

### TC-054 — Opening a language shows that language at the profile age

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Books by Language → View All
- **Test data:** Tap English

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the English card | Listing opens with content-desc "Navigate up", id/search_bar, a filter icon and books |
| 2 | Open 3 books and read Language + Age Group | id/language = "English" and id/age_group matches the profile age for every book |

**Locators:** id/cat_name, id/bookname, id/language, id/age_group

### TC-055 — Genre tile counts and results respect language + age

**Priority:** P2 · **Type:** Positive · **Automation:** Hybrid

- **Preconditions:** Books by Genre landing and a genre listing
- **Test data:** Genre: Fiction
- **Notes:** Counts are server-side; compare tile count with the number of items in the listing as a proxy.

| # | Step | Expected result |
|---|---|---|
| 1 | Read the Fiction tile count on the landing | A count is displayed and is lower than the all-language total (language+age filtered) |
| 2 | Open Fiction and count the cards after scrolling | The number of books is consistent with the tile count |
| 3 | Open books and read metadata | Language and Age Group match the profile for each book |

**Locators:** id/cat_card, id/cat_name, id/book_count, id/bookname

### TC-056 — Books by Age Group lists all tiers and applies only the language filter

**Priority:** P2 · **Type:** Positive · **Automation:** Hybrid

- **Preconditions:** Home → Books by Age Group → View All
- **Test data:** Profile age = 8 to 11 Years
- **Notes:** Report issue 19: the sheet currently also offers a Genres category carrying the shared preset.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the landing | Four tiles are listed: 3 to 8 Years, 8 to 11 Years, 11 to 14 Years, Young Adults |
| 2 | Open "Young Adults" | A listing opens; books are not restricted to the profile age tier |
| 3 | Open its filter sheet | No Age Group category; only Languages (plus fixed genre/Book Type categories) applies to the data (spec §4) |

**Locators:** id/item_text, id/ll_main, id/tvCategoryName

### TC-057 — Kavitaye has no age filtering and at least 10 items

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Home → Kavitaye → View All at profile age 8 to 11 Years
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Open the listing and count visible cards | At least 10 poetry books are rendered (2026-12-10: 282 in the shelf) |
| 2 | Open 3 books and read Age Group | Age groups other than the profile age appear (no age filtering, spec §4) |

**Locators:** id/bookname, id/tvCategoryName

### TC-058 — Exam Warriors books are Self-Help and 8+ only

**Priority:** P2 · **Type:** Positive · **Automation:** Manual

- **Preconditions:** Exam Warriors → View All at 8 to 11 Years
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Open 3 Exam Warriors books | Book Detail opens for each |
| 2 | Read Genre and Age Group | Genre = Self-Help and Age Group is 8-11 / 11-14 / Young Adults |
| 3 | Switch to the ANIMATED BOOKS tab | The tab shows the animated subset of the same section without a crash |

**Locators:** id/bookname, id/genre, id/age_group

### TC-059 — Learn New Language applies no age or language filtering

**Priority:** P2 · **Type:** Positive · **Automation:** Hybrid

- **Preconditions:** Learn New Language → View All
- **Test data:** None
- **Notes:** The filter_test pass found primer cards that open without standard metadata fields.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the listing | Primer cards are listed (e.g. Limbu Primer, Nocte Primer, Ho-Odia Primer, Kashmiri (Perso-Arabic) Primer) and no filter icon exists |
| 2 | Open two primer books | Book Detail opens; language differs from the profile languages (no language filter applied) |
| 3 | Open a third card | If the card exposes no metadata, record it as a blocked card rather than a failure |

**Locators:** id/bookname, id/language, id/age_group

### TC-060 — Popular Books pool is 100 and refreshed monthly

**Priority:** P2 · **Type:** Positive · **Automation:** Manual

- **Preconditions:** Access across month boundaries
- **Test data:** Section: Popular Books
- **Notes:** Requires a month boundary or backend control.

| # | Step | Expected result |
|---|---|---|
| 1 | Read the Popular Books shelf title | Title shows "(100)" |
| 2 | Compare the book order in two sessions on the same day | Order is stable within the same refresh period |
| 3 | Re-check after the monthly refresh | The set/order changes while the count stays 100 |

**Locators:** id/title, id/bookname

### TC-061 — ReadSmart and Rhymes apply only the language filter internally

**Priority:** P2 · **Type:** Positive · **Automation:** Hybrid

- **Preconditions:** ReadSmart → View All and Rhymes Corner → View All at 8 to 11 Years
- **Test data:** Language = English

| # | Step | Expected result |
|---|---|---|
| 1 | Apply Languages = English in ReadSmart | Results reload |
| 2 | Open 3 ReadSmart books and read Language | id/language = "English" for all three (report issue 2 says non-English items appeared) |
| 3 | Repeat in Rhymes Corner | id/language = "English" for all three |

**Locators:** id/cbOption, id/btnApply, id/language

### TC-070 — Category landings have no filter control

**Priority:** P1 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** Home
- **Test data:** Landings: Books by Language, Books by Genre, Books by Age Group

| # | Step | Expected result |
|---|---|---|
| 1 | Open Books by Language → View All | Landing lists language cards; no filter icon is present |
| 2 | Open Books by Genre → View All | Landing lists genre cards; no filter icon is present |
| 3 | Open Books by Age Group → View All | Landing lists four age tiles; no filter icon is present |

**Locators:** content-desc Filter, id/img_filter, id/lang_card, id/cat_card, id/item_text

### TC-071 — Authors landing offers author search and opens an Author listing

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Home → Books by Authors → View All
- **Test data:** Author: A. A. Milne (Books : 1)

| # | Step | Expected result |
|---|---|---|
| 1 | Open the landing | Author cards with "Explore Reads" buttons and a search field with placeholder "Search Authors(Enter at least 3 characters to guide you better)" are shown; no filter icon on the landing |
| 2 | Tap "Explore Reads" on A. A. Milne | Author listing opens: header "Author", "A. A. Milne", "Books : 1", search placeholder "Search Author Books" |
| 3 | Verify the listing filter | A filter icon (id/img_filter) exists on the listing |

**Locators:** id/search_bar, id/cv_parent, id/btn_explore, content-desc Navigate up

### TC-072 — Publishers landing opens a Publisher listing with a filter

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Home → Books by Publisher → View All
- **Test data:** Publisher: ACK - Amar Chitra Katha (Books : 122)

| # | Step | Expected result |
|---|---|---|
| 1 | Open the landing | Publisher cards with counts and a "Search Publishers(Enter at least 3 characters to guide you better)" field are shown; no filter icon on the landing |
| 2 | Tap the first publisher card | Publisher listing opens with header "Publisher", "ACK - Amar Chitra Katha", "Books : 122" |
| 3 | Verify the listing filter | A filter icon (id/img_filter) exists on the listing |

**Locators:** id/search_bar, id/cv_parent, id/img_filter

### TC-073 — Toolbar and system Back always land on the expected screen

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Any detail or listing screen
- **Test data:** None
- **Notes:** Report issue 10: Back labels differ between screens (Back / Navigate up / Profile).

| # | Step | Expected result |
|---|---|---|
| 1 | From Book Detail tap content-desc "Navigate up" | Returns to the list the book was opened from |
| 2 | From the same list press system Back | Returns to the previous screen (Home or the landing); no dead end |
| 3 | From Search results press system Back | Returns to Home with the bottom navigation visible |

**Locators:** content-desc Navigate up, content-desc Back (id/img_back)

### TC-074 — Exam Warriors tabs switch between EBOOKS and ANIMATED BOOKS

**Priority:** P2 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Exam Warriors → View All
- **Test data:** None
- **Notes:** Tabs are TextViews without ids — locate by text (report locator improvement 12).

| # | Step | Expected result |
|---|---|---|
| 1 | Read the tab row | EBOOKS is selected (selected="true") and ANIMATED BOOKS is not |
| 2 | Tap ANIMATED BOOKS | The grid reloads with animated items; ANIMATED BOOKS becomes selected and EBOOKS is deselected |
| 3 | Tap EBOOKS again | The original list returns; no crash |

**Locators:** id/tabLayout, id/bookname

### TC-077 — Author/Publisher landing search respects its boundaries

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Books by Authors → View All (and Books by Publishers → View All)
- **Test data:** Queries: "" (empty), "A", "A. A. Milne", "@#$", "zzqqxx"
- **Notes:** Behaviour of the landing search fields was not exercised in exploration; expectations follow the landing placeholder (open question 15).

| # | Step | Expected result |
|---|---|---|
| 1 | Submit an empty query on the Authors landing | The full author list is still shown; no crash |
| 2 | Submit a 1-character query on the Authors landing | The list narrows to matching authors (the placeholder asks for at least 3 characters, so record the observed behaviour) |
| 3 | Submit "A. A. Milne" | Only the matching author card(s) are listed |
| 4 | Submit "@#$" | No crash; a no-match state or empty list is shown |
| 5 | Submit "zzqqxx" and then clear it | A no-match state is shown, and clearing restores the complete author list |
| 6 | Repeat the empty and no-match checks on the Publishers landing | Same behaviour with the "Search Publishers" placeholder |

**Locators:** id/search_bar, id/cv_parent, id/bookname, id/btn_explore

### TC-080 — In-list search finds a matching book inside the section

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Any listing with a search field, e.g. Newly Added Books → View All
- **Test data:** Query: "the"

| # | Step | Expected result |
|---|---|---|
| 1 | Tap id/search_bar and type "the", then press Enter | The field shows "the" |
| 2 | Read the results | Matching cards are listed with id/bookname and id/authorname (e.g. "The Tragedy of Hamlet" / "William Shakespeare") |

**Locators:** id/search_bar, id/bookname, id/authorname

### TC-081 — In-list search ignores an empty submit

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Any listing with a search field
- **Test data:** Query: ""
- **Notes:** Behaviour not recorded in exploration — confirm and update the expected result (open question 5).

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the search field and press Enter with it empty | No crash; the app stays on the section |
| 2 | Read the grid | The full section list is still displayed (no empty state forced by an empty query) |

**Locators:** id/search_bar, id/click_button

### TC-082 — In-list search with special characters

**Priority:** P2 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Any listing with a search field
- **Test data:** Query: "%$#"

| # | Step | Expected result |
|---|---|---|
| 1 | Type "%$#" and press Enter | No crash and no ANR |
| 2 | Read the result area | Either matching cards or the empty state is shown; no error dialog |

**Locators:** id/search_bar

### TC-083 — In-list search with no matches shows the empty state

**Priority:** P1 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** Newly Added Books → View All
- **Test data:** Query: "Exam" (no match expected in this section)

| # | Step | Expected result |
|---|---|---|
| 1 | Type "Exam" and press Enter | Field shows "Exam" |
| 2 | Read the screen | Text "Books are not available!" and "Currently, book are not available. Try again later." is shown |
| 3 | Check for the recovery control | A "Refresh" action is available |
| 4 | Tap Refresh | The section requeries; no crash |

**Locators:** id/search_bar, content-desc Refresh

### TC-084 — In-list search accepts a long query (max length)

**Priority:** P2 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Any listing with a search field
- **Test data:** Query: 100-character string of "a"
- **Notes:** Field max length is not documented in the report — record the observed limit.

| # | Step | Expected result |
|---|---|---|
| 1 | Type or paste 100 characters and press Enter | The field holds the query (or truncates to a documented maximum) without freezing |
| 2 | Read the result area | No crash; the empty state or results are shown |

**Locators:** id/search_bar

### TC-085 — Clearing the in-list search restores the full list

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** A listing with an active in-list query
- **Test data:** Query: "the"

| # | Step | Expected result |
|---|---|---|
| 1 | Clear the search field with backspaces | The field becomes empty |
| 2 | Observe the grid | The unfiltered section list is restored |
| 3 | Use the toolbar Back | Returns to Home without a crash |

**Locators:** id/search_bar, id/click_button

### TC-090 — Book Detail shows all metadata fields

**Priority:** P0 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Any listing
- **Test data:** Book: "The Tragedy of Hamlet"

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the book card | Book Detail opens with id/bookTitle = "The Tragedy of Hamlet" |
| 2 | Read the metadata block | Title, rating (id/book_rating), author, publisher, summary, pages, year, age group, language, genre and download count are populated (empty values are a defect) |
| 3 | Check the primary action | Button id/btnStartReading ("Download Now") is present |

**Locators:** id/bookTitle, id/book_rating, id/authorName, id/publisherName, id/bookSummary, id/pages, id/year, id/age_group, id/language, id/genre, id/download_count, id/btnStartReading

### TC-091 — Summary expands

**Priority:** P2 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Book Detail with a long summary
- **Test data:** Any book

| # | Step | Expected result |
|---|---|---|
| 1 | Note the summarised text height | The summary is truncated/short |
| 2 | Tap content-desc "Expand" | The full summary text is shown without layout breakage |

**Locators:** id/bookSummary, content-desc Expand

### TC-092 — Book language metadata matches the book

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Book Detail reachable
- **Test data:** Sampled Bengali/Kannada titles, e.g. "ভাল বন্ধুসকল", "Hasinaala Mitraru"
- **Notes:** Known defect: these titles reported Language: English — report issue 5.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the Bengali title and read id/language | Language = Bengali |
| 2 | Open the Kannada title and read id/language | Language = Kannada |

**Locators:** id/bookTitle, id/language

### TC-093 — Book covers expose the real title as content-desc

**Priority:** P2 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Any grid with covers
- **Test data:** None
- **Notes:** Known defect: all covers share content-desc "sample book name" — report issue 6.

| # | Step | Expected result |
|---|---|---|
| 1 | Inspect a cover node | content-desc equals the book title (+ author), not the placeholder "sample book name" |
| 2 | Check 3 different covers | Every cover has its own distinct label |

**Locators:** id/bookphoto

### TC-094 — Grid titles are not truncated

**Priority:** P2 · **Type:** Regression · **Automation:** Manual

- **Preconditions:** Any grid with long titles
- **Test data:** Titles: "The Tragedy of Hamlet", "अध्याय 34 (सांकेतिक भाषा)"
- **Notes:** Known defect: titles are ellipsised ("The Tragedy of Haml…") — report issue 8.

| # | Step | Expected result |
|---|---|---|
| 1 | Inspect the card text in the grid | The full title is readable (two lines, marquee or tooltip) or the full text is available as content-desc |
| 2 | Compare with Book Detail | Detail title and grid title are the same string |

**Locators:** id/bookname

### TC-095 — Share Book opens a share chooser

**Priority:** P2 · **Type:** Positive · **Automation:** Manual

- **Preconditions:** Book Detail open
- **Test data:** Any book
- **Notes:** External intent — not exercised in exploration (area not reached).

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Share Book | The Android share chooser opens with the book title/link |
| 2 | Press Back | Returns to Book Detail inside the app |

**Locators:** id/shareBook

### TC-096 — Save Book adds the title to Meri Pustake

**Priority:** P2 · **Type:** Positive · **Automation:** Manual

- **Preconditions:** Book Detail open; note the current Meri Pustake list
- **Test data:** Any book
- **Notes:** Mutates local library state — restore afterwards.

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Save Book | A confirmation/toast is shown and the button reflects the saved state |
| 2 | Open Meri Pustake | The same title appears in the saved list |
| 3 | Undo by deleting it (see TC-102) | The list returns to its previous state |

**Locators:** id/saveBook, id/navigation_library, id/bookname

### TC-097 — Download Now downloads the book

**Priority:** P2 · **Type:** Positive · **Automation:** Manual

- **Preconditions:** Book Detail open with network available
- **Test data:** Any book
- **Notes:** Consumes storage/bandwidth — run on a test device and clean up.

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Download Now | A progress indicator is shown and then a success state/reader opens |
| 2 | Open Meri Pustake | The book appears with a progress value |
| 3 | Re-open Book Detail | The button/state reflects that the book is already downloaded |

**Locators:** id/btnStartReading

### TC-098 — A card that cannot expose metadata fails gracefully

**Priority:** P1 · **Type:** Negative · **Automation:** Hybrid

- **Preconditions:** Learn New Language → View All (primer cards) or any listing
- **Test data:** Cards observed as BLOCKED / without detail fields, e.g. Tibetan Primer, Gondi-Odia Primer
- **Notes:** The earlier filter pass found primer cards that did not expose the standard detail fields (report §Areas/limitations).

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the primer card | Book Detail either opens with metadata or the app returns to the list without a crash or a blank screen |
| 2 | If it opens, read the metadata block | Empty Language/Age/Genre fields are flagged as missing data rather than shown as blank rows |
| 3 | Press Back | Returns to the listing; the card is still present |
| 4 | Tap the neighbouring card that does open | Detail opens normally, proving the list itself is not broken |

**Locators:** id/bookname, id/click_button, id/bookTitle, content-desc Navigate up

### TC-100 — Meri Pustake lists saved books with progress

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** At least one saved book exists
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the Meri Pustake bottom tab | The screen opens with id/search_bar and saved-book cards id/cv_main |
| 2 | Read a card | Title (id/bookname), author (id/authorname), progress (id/tv_percent) and a Delete icon are present |
| 3 | Search the list with id/search_bar | The list narrows to matching titles |

**Locators:** id/search_bar, id/cv_main, id/bookname, id/authorname, id/tv_percent, content-desc Delete

### TC-101 — Progress values stay within 0-100%

**Priority:** P2 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Several saved books with different progress
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Read every id/tv_percent value on screen | Each value is a percentage between 0 and 100 and ends with "%" |
| 2 | Open a book with 0% and one with 100% | Both render without layout issues |

**Locators:** id/tv_percent

### TC-102 — Deleting a saved book asks for confirmation

**Priority:** P1 · **Type:** Negative · **Automation:** Manual

- **Preconditions:** Meri Pustake has at least one book that may be deleted
- **Test data:** Any saved book
- **Notes:** Destructive; not exercised in exploration. If the app deletes without confirmation, raise it as a defect.

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the Delete icon on a book | A confirmation dialog appears naming the book |
| 2 | Tap Cancel | The book is still in the list |
| 3 | Tap Delete and confirm | The book disappears from the list and the change survives reopening the tab |

**Locators:** content-desc Delete, id/delete_book, id/bookname

### TC-103 — Meri Pustake search boundaries

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Meri Pustake with at least 3 saved books
- **Test data:** Queries: "", "a", "@#$", a title fragment like "the"
- **Notes:** Meri Pustake search was only observed as present; the no-match state text is unknown (open question 16).

| # | Step | Expected result |
|---|---|---|
| 1 | Submit an empty query | All saved books are still listed; no crash |
| 2 | Submit a title fragment that exists | Only matching saved cards remain, each with id/bookname |
| 3 | Submit "@#$" | No crash; an empty result area or the full list is shown consistently |
| 4 | Clear the query | The complete saved-books list is restored |

**Locators:** id/search_bar, id/cv_main, id/bookname

### TC-110 — Snapshots lists events with full detail

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Network available
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the Snapshots bottom tab | A loading state ("Fetching Data…") is shown first |
| 2 | Wait for the list | A year header (id/tvYearHeader) and event cards are shown |
| 3 | Read one card | Event name (id/tvEventName), location (id/location) and date (id/eventDate) are all populated |

**Locators:** id/tvYearHeader, id/cardView, id/tvEventName, id/location, id/eventDate

### TC-111 — Snapshots loading state recovers on a slow network

**Priority:** P2 · **Type:** Boundary · **Automation:** Manual

- **Preconditions:** Throttled/slow network or airplane mode toggled
- **Test data:** None
- **Notes:** Report issue 9: the overlay had no cancel/retry and blocked navigation.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Snapshots with a throttled connection | The loading indicator is visible and the app stays responsive |
| 2 | Wait for completion | The event list renders, or an explicit retry/error state is offered |
| 3 | Re-open the tab | The list loads without a stale "Fetching Data…" overlay |

**Locators:** id/tvYearHeader, id/cardView

### TC-112 — An event opens its gallery and Back returns

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Snapshots list loaded
- **Test data:** Any event card

| # | Step | Expected result |
|---|---|---|
| 1 | Tap an event card | Snapshot detail opens with a gallery grid (id/imageRecyclerView) |
| 2 | Read the gallery images | Gallery images are present (content-desc "Gallery image") |
| 3 | Tap content-desc "Navigate up" | Returns to the Snapshots list |

**Locators:** id/cardView, id/imageRecyclerView, content-desc Navigate up, content-desc Gallery image

### TC-113 — Gallery images have distinct accessibility labels

**Priority:** P2 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Snapshot detail open
- **Test data:** None
- **Notes:** Known limitation: all images share the label "Gallery image" (report) and events have no captions.

| # | Step | Expected result |
|---|---|---|
| 1 | Inspect the gallery image nodes | Each image has a meaningful caption/label, not the repeated "Gallery image" |
| 2 | Compare two images | Their labels differ |

**Locators:** content-desc Gallery image

### TC-120 — Rewards shows totals and badges

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Signed-in profile with reading history
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the Rewards tab | Status text (id/rewardText) is shown, e.g. "No Badges Earned Today!" |
| 2 | Read the totals | Reading minutes (id/minutes) and total badges (id/tv_total_badge) are numeric and non-negative |
| 3 | Read the badge row | Badge images such as id/tortoiseImage and id/rabbitImage are rendered |

**Locators:** id/rewardText, id/minutes, id/tv_total_badge, id/timeFilterSpinner, id/days_spinner, id/tortoiseImage, id/rabbitImage

### TC-121 — The time filter changes the aggregated range

**Priority:** P2 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Rewards screen open
- **Test data:** Options in id/timeFilterSpinner

| # | Step | Expected result |
|---|---|---|
| 1 | Note the current range and minutes | e.g. "All Time" with the current total |
| 2 | Select the smallest range (e.g. today/7 days) | id/days_spinner reflects the new range |
| 3 | Compare the totals | Totals change to the new range and never show a larger value than a wider range |

**Locators:** id/timeFilterSpinner, id/days_spinner, id/minutes

### TC-122 — Empty rewards state is explicit

**Priority:** P2 · **Type:** Negative · **Automation:** Manual

- **Preconditions:** A profile with no reading in the selected range
- **Test data:** Range with zero reading
- **Notes:** Needs a controlled profile; the state text was observed on the live profile.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Rewards with no reading in the range | A clear empty message is shown (e.g. "No Badges Earned Today!") |
| 2 | Read the totals | Totals show 0 rather than blank or negative values |

**Locators:** id/rewardText, id/tv_total_badge

### TC-130 — Profile shows identity, statistics and reading session

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Signed-in profile
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the Profile tab | Avatar (id/userphoto) is shown |
| 2 | Read the identity block | Name (id/text_username), email (id/text_email), mobile (id/phonetv) and "Age Group: 8 to 11 Years" (id/age_group) are shown |
| 3 | Read the statistics | Current streak, longest streak, reading hours and visited books show numeric values |
| 4 | Read the reading session | A chosen session (e.g. "Rabbit") is shown next to the options Tortoise 5 / Rabbit 10 / Horse 15 / Cheetah 30 |
| 5 | Verify the edit entry point | id/edit_profile is present |

**Locators:** id/userphoto, id/text_username, id/text_email, id/phonetv, id/age_group, id/day_streak_value, id/longestStreakvalue, id/reading_session_val, id/edit_profile

### TC-131 — PII is masked on Profile and in the drawer

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Signed-in profile
- **Test data:** None
- **Notes:** Known defect: email and phone are shown in plain text — report issue 11.

| # | Step | Expected result |
|---|---|---|
| 1 | Read the email on Profile | The address is masked (e.g. m•••@gmail.com) or requires an explicit reveal |
| 2 | Read the mobile number | The number is masked (e.g. 87••••••72) |
| 3 | Open the drawer and read the header | Name/email in id/username and id/emailTxt are treated consistently with Profile |

**Locators:** id/text_email, id/phonetv, id/username, id/emailTxt

### TC-132 — Edit Profile opens with every field populated

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Profile → Edit Profile
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Edit Profile (id/edit_profile) | The Edit Profile screen opens with title id/title = "Edit Profile" and button id/submitbutton = "Update" |
| 2 | Read the fields | Name, Email, Gender, Phone Number, Date of Birth, Age Group, Mentor Type, Mentor Name, Zip Code and District each show the current value |
| 3 | Check the OTP hints | Rows that need verification show an "OTP sent to …" hint |

**Locators:** id/edit_profile, id/nametv, id/et_email, id/genderDropdown, id/phonetv, id/etDob, id/agegroup_dropdown, id/mentor_type_dropdown, id/etMentorName, id/zipcodetv, id/etDistrict, id/submitbutton

### TC-133 — Update with unchanged values saves successfully

**Priority:** P2 · **Type:** Positive · **Automation:** Manual

- **Preconditions:** Edit Profile open, no values changed
- **Test data:** None
- **Notes:** May trigger an OTP flow (hint "OTP sent to …") — treat as manual until the flow is mapped (open question 7).

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Update without editing | A success confirmation is shown and no validation error appears |
| 2 | Re-open Profile | All values are unchanged |
| 3 | Re-open Edit Profile | The same values are still present |

**Locators:** id/submitbutton

### TC-134 — Email field rejects invalid values

**Priority:** P0 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** Edit Profile → Email field
- **Test data:** Values: "" (empty), "abc", "abc@", "@abc.com", "a b@c.com"

| # | Step | Expected result |
|---|---|---|
| 1 | Clear the email and tap Update | Inline validation marks the field invalid; no save and no OTP is sent |
| 2 | Enter "abc" and tap Update | Validation error "enter a valid email" style message; no save |
| 3 | Enter "abc@" and tap Update | Validation error; no save |
| 4 | Enter a valid address and tap Update | The field is accepted and the save/OTP flow proceeds |

**Locators:** id/et_email, id/submitbutton

### TC-135 — Phone field rejects invalid values

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Edit Profile → Phone field (read-only in this pass; use the edit entry point)
- **Test data:** Values: "", "12345", "ABCDEFGHIJ", "87006@8372", 12 digits
- **Notes:** The phone row was read-only on the live screen — confirm the edit path before automating (open question 7).

| # | Step | Expected result |
|---|---|---|
| 1 | Submit a 5-digit number | Validation error; no save |
| 2 | Submit letters only | Validation error or input is rejected; no letters are persisted |
| 3 | Submit a value with a special character | Validation error; no save |
| 4 | Submit 10 digits | Accepted and the save/OTP flow proceeds |
| 5 | Submit 12 digits | Rejected or truncated per the documented rule; record the observed limit |

**Locators:** id/phonetv, id/submitbutton

### TC-136 — Name field boundaries

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Edit Profile → Name
- **Test data:** Values: "" (empty), "A", 60-character string, "Name @#$%"

| # | Step | Expected result |
|---|---|---|
| 1 | Clear the name and tap Update | Validation error; no save |
| 2 | Enter a single character "A" and tap Update | Accepted (or a minimum-length rule is reported explicitly) |
| 3 | Enter a 60-character name | Accepted or truncated to the documented maximum without layout breakage |
| 4 | Enter "Name @#$%" | Rejected or sanitised; the stored value never contains stray symbols |

**Locators:** id/nametv, id/submitbutton

### TC-137 — Date of birth rejects invalid dates

**Priority:** P1 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Edit Profile → Date of Birth
- **Test data:** Values: "", "2030-01-01" (future), "1899-01-01" (implausibly old), "31-02-2020" (malformed)

| # | Step | Expected result |
|---|---|---|
| 1 | Clear the date and tap Update | Validation error; no save |
| 2 | Enter a future date | Rejected with a message; no save |
| 3 | Enter an implausibly old date | Rejected or flagged; no save |
| 4 | Enter a malformed date | Rejected; the field keeps a valid previous value |
| 5 | Enter a valid date for the 8-11 band | Accepted; the Age Group dropdown reflects the derived tier |

**Locators:** id/etDob, id/agegroup_dropdown, id/submitbutton

### TC-138 — Zip code boundaries

**Priority:** P2 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Edit Profile → Zip Code
- **Test data:** Values: "", "ABC123", "12", 10 digits
- **Notes:** Live value was 110019 — use a 6-digit code for the positive case.

| # | Step | Expected result |
|---|---|---|
| 1 | Submit an empty zip code | Validation error; no save |
| 2 | Submit letters | Rejected; only numeric input is accepted |
| 3 | Submit 2 digits | Rejected with the documented length rule |
| 4 | Submit a 6-digit code | Accepted; the save/OTP flow proceeds |

**Locators:** id/zipcodetv, id/submitbutton

### TC-139 — Changing the age group changes section visibility

**Priority:** P1 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Profile → Edit Profile; Age Group dropdown works (verified 2026-12-15)
- **Test data:** Tier 3 to 8 Years
- **Notes:** Verified 2026-12-15 across all four tiers. Dropdown opens on one tap; first system Back only closes the dropdown layer, a second Back returns to Profile. Age Group is the only field changed.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Profile → Edit Profile and tap id/agegroup_dropdown | Dropdown list opens with 3 to 8 Years, 8 to 11 Years, 11 to 14 Years, Young Adults |
| 2 | Tap "3 to 8 Years" | Sheet closes; id/agegroup_dropdown reads "3 to 8 Years " |
| 3 | Tap Update (id/submitbutton) and return to Profile | id/age_group reads "Age Group: 3 to 8 Years"; no OTP, CAPTCHA or verification prompt appears |
| 4 | Open Home and scroll the shelves | Exam Warriors is absent; ReadSmart (24) and Rhymes Corner (36) are present; the poetry shelf reads "Poems / Poetry collection (288)" |
| 5 | Set 11 to 14 Years and reopen Home | Exam Warriors is present; ReadSmart and Rhymes are absent (verified 2026-12-15) |
| 6 | Set Young Adults and reopen Home | Exam Warriors present; ReadSmart and Rhymes absent |
| 7 | Restore 8 to 11 Years and confirm Profile | id/age_group reads "Age Group: 8 to 11 Years" and all four shelves return |

**Locators:** id/agegroup_dropdown, android:id/text1, id/submitbutton, id/age_group, id/title

### TC-140 — District and Mentor Name boundaries

**Priority:** P2 · **Type:** Boundary · **Automation:** Auto

- **Preconditions:** Edit Profile → District (id/etDistrict) and Mentor Name (id/etMentorName)
- **Test data:** Values: "" (empty), "S", 80-character string, "@#$%"
- **Notes:** Mentor Type / District rules were not exercised during exploration (open question 7).

| # | Step | Expected result |
|---|---|---|
| 1 | Clear the District and tap Update | The app either rejects with a validation message or saves an empty value consistently with Mentor Type; no crash |
| 2 | Enter "@#$%" in District | Rejected or sanitised; no stray symbols are persisted |
| 3 | Clear Mentor Name while Mentor Type = "I shall read on my own" | Save proceeds (mentor name not required for that type) |
| 4 | Set Mentor Type to a mentor-based option and clear Mentor Name | Validation requires a mentor name; no save |
| 5 | Enter an 80-character mentor name | Accepted or truncated at the documented maximum without layout breakage |

**Locators:** id/etDistrict, id/etMentorName, id/submitbutton

### TC-150 — Navigation drawer opens with the menu and version

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** App on Home
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap id/menu_button | The drawer opens with header id/drawerHeader, name (id/username) and email (id/emailTxt) |
| 2 | Read the reading-sessions value | id/vistor_count_value shows a number |
| 3 | Scroll the menu | Entries Home, About, Categories, Partners, Learn New Languages, Wish a Book, ReP in the News, Digital Resources, Share App, Rate Us plus a version string (id/app_version) are listed |

**Locators:** id/menu_button, id/drawerHeader, id/username, id/emailTxt, id/vistor_count_value, id/navigation_recycler_view, id/app_version

### TC-151 — Drawer entries open their screens

**Priority:** P2 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** Drawer open
- **Test data:** Entries: About, Categories, Partners, ReP in the News, Digital Resources
- **Notes:** These destinations were not opened during exploration — record each screen and update the report/catalog.

| # | Step | Expected result |
|---|---|---|
| 1 | Tap About | An About screen opens with a title and content; no crash |
| 2 | Press Back | Returns to Home with the drawer closed |
| 3 | Repeat for Categories, Partners, ReP in the News and Digital Resources | Each opens its own screen and Back returns to Home |

**Locators:** android:id/text1, content-desc Navigate up

### TC-152 — Share App and Rate Us leave the app cleanly

**Priority:** P2 · **Type:** Negative · **Automation:** Manual

- **Preconditions:** Drawer open
- **Test data:** None
- **Notes:** External side effects — manual only.

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Share App | The Android share chooser opens with an app link |
| 2 | Press Back | Returns to the app without a crash |
| 3 | Tap Rate Us | The store listing (or a chooser) opens |
| 4 | Press Back | Returns to the app without a crash |

**Locators:** android:id/text1

### TC-160 — ReadSmart book opens the player and Read More shows Book Detail

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** ReadSmart → View All at 8 to 11 Years
- **Test data:** Any ReadSmart book

| # | Step | Expected result |
|---|---|---|
| 1 | Tap a ReadSmart book | The landscape player opens with id/playerView and title id/title |
| 2 | Tap Read More (id/readMore) | Book Detail opens with id/bookTitle matching the player title |
| 3 | Press Back twice | Returns to the ReadSmart listing |

**Locators:** id/bookname, id/playerView, id/readMore, id/bookTitle

### TC-161 — Player controls respond

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** ReadSmart player open
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap Pause then Play | The icon toggles between "Pause" and "Play" and playback state changes |
| 2 | Drag the seek bar (id/exo_progress) | Playback position moves and the video continues from the new position |
| 3 | Tap Settings | The player settings menu opens; the video keeps playing |

**Locators:** content-desc Play / Pause, id/exo_progress, content-desc Settings

### TC-162 — Player back button is labelled correctly

**Priority:** P2 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** ReadSmart player open
- **Test data:** None
- **Notes:** Known defect: the label is "Profile" — report issue 7.

| # | Step | Expected result |
|---|---|---|
| 1 | Read the content-desc of id/back | The label is "Back" or "Navigate up" |

**Locators:** id/back

### TC-163 — Player back returns to the ReadSmart listing

**Priority:** P1 · **Type:** Positive · **Automation:** Auto

- **Preconditions:** ReadSmart player open
- **Test data:** None

| # | Step | Expected result |
|---|---|---|
| 1 | Tap the player back control (id/back) | Returns to the ReadSmart listing with the same set of books |
| 2 | Tap the book again, then press system Back | Returns to the listing again; no dead end |

**Locators:** id/back, id/bookname

### TC-170 — Empty section state is explicit and recoverable

**Priority:** P1 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** Any section that can return no results
- **Test data:** Query/filter with no matches, e.g. Newly Added Books + "Exam"

| # | Step | Expected result |
|---|---|---|
| 1 | Produce the empty result | No book cards are rendered |
| 2 | Read the message | "Books are not available!" and "Currently, book are not available. Try again later." are shown |
| 3 | Tap Refresh | The section requeries and the previous results return when the section has data |
| 4 | Press Back | Returns to Home without a crash |

**Locators:** id/search_bar, content-desc Refresh

### TC-171 — Loading overlays never block the user

**Priority:** P2 · **Type:** Negative · **Automation:** Manual

- **Preconditions:** Slow network
- **Test data:** Screens: Snapshots, section transitions
- **Notes:** Report issue 9: overlays blocked the UI with no cancel/retry.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Snapshots on a throttled connection | The loading indicator is shown but Back/navigation still work |
| 2 | Wait 5 seconds | The list appears or an explicit retry is offered |
| 3 | Press Back during loading | Returns to the previous screen; no stuck overlay remains |

**Locators:** id/tvYearHeader, content-desc Refresh

### TC-172 — Offline handling and recovery

**Priority:** P1 · **Type:** Negative · **Automation:** Manual

- **Preconditions:** Device airplane mode toggled off/on
- **Test data:** None
- **Notes:** No offline test was performed during exploration (area not reached).

| # | Step | Expected result |
|---|---|---|
| 1 | Turn off network and open Home | Either cached content or a clear error/retry state is shown; no crash or infinite spinner |
| 2 | Search any query offline | An error/empty state is shown instead of a stale result list |
| 3 | Turn the network back on and retry | Content loads normally without restarting the app |

**Locators:** id/search_bar, content-desc Refresh, id/click_button

### TC-180 — Interactive elements have meaningful accessibility labels

**Priority:** P2 · **Type:** Regression · **Automation:** Hybrid

- **Preconditions:** All screens reachable from the flows above
- **Test data:** None
- **Notes:** Known gaps: report issues 6, 7, 10 and locator-improvement list 1.

| # | Step | Expected result |
|---|---|---|
| 1 | Audit the toolbar icons | Hamburger, Settings, Delete and Chat Bot expose a meaningful content-desc (report lists them as labels missing) |
| 2 | Audit book covers | Each cover exposes the book title, not "sample book name" |
| 3 | Audit back controls | Search uses "Back", detail screens "Navigate up", the player "Back" — one consistent convention |

**Locators:** content-desc audit across Home, lists, Book Detail, filter sheet, player, drawer

### TC-181 — Author/Publisher listing filter icon is labelled "Filter"

**Priority:** P2 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Author or Publisher book listing open
- **Test data:** None
- **Notes:** Known defect: the value is "audio" — report issue 17.

| # | Step | Expected result |
|---|---|---|
| 1 | Read the content-desc of id/img_filter | The value is "Filter" |

**Locators:** id/img_filter

### TC-182 — Filter options expose stable ids and readable state

**Priority:** P2 · **Type:** Regression · **Automation:** Auto

- **Preconditions:** Any filter sheet
- **Test data:** Category: Languages
- **Notes:** Known limitation: options share cbOption/optionContainer and the list reorders — report issue 12 / locator improvement 4.

| # | Step | Expected result |
|---|---|---|
| 1 | Expand a category | Each option row has a unique id or test tag, e.g. filter_option_language_english |
| 2 | Check an option | The selected state is exposed on the option node (checked=true or selected=true) |
| 3 | Re-read the list order | Options keep a stable order after selection |

**Locators:** id/cbOption, id/tvOption, id/optionContainer

### TC-183 — Blocking pop-up is dismissible and does not eat taps

**Priority:** P1 · **Type:** Negative · **Automation:** Auto

- **Preconditions:** App resumed/relaunched on Home (the pop-up reappears on resume)
- **Test data:** None
- **Notes:** Known defect (2026-12-15): with the pop-up up, taps on Home did nothing for minutes, while the text listing showed no dialog at all — only the raw dump exposed id/popUp and id/imageViewCross. This is both a UX and an accessibility defect.

| # | Step | Expected result |
|---|---|---|
| 1 | After the app is resumed, tap any Home shelf "View All" without dismissing anything | The tap either opens the listing or the pop-up is visibly on top — it must never be silently swallowed |
| 2 | Inspect the accessibility tree for the pop-up | The dialog is present in the text hierarchy (not only the raw hierarchy), so assistive tech and automation can see it |
| 3 | Tap the cross (id/imageViewCross) | The pop-up closes and Home becomes interactive |
| 4 | If the notification alert appears, tap Cancel (android:id/button2) | The alert closes; no permission is granted |
| 5 | Tap the same "View All" again | The listing opens (content-desc "Navigate up", id/img_filter) |

**Locators:** id/popUp, id/imageViewCross, content-desc Close, id/alertTitle, android:id/button2, id/view_more

### TC-184 — Section titles and counts are served dynamically

**Priority:** P2 · **Type:** Regression · **Automation:** Hybrid

- **Preconditions:** Two sessions on different days, same app version
- **Test data:** NDL.3.5.7, same 8-11 profile on 2026-12-10 and 2026-12-15
- **Notes:** Observed 2026-12-15 with no app update. Tests must not hard-code counts or exact "Learn New Language(s)" wording (inferred: server-driven content).

| # | Step | Expected result |
|---|---|---|
| 1 | Read the shelf names/counts on day 1 | Record e.g. "Books by Authors (98)", "Rhymes Corner (42)", "Learn New Language (119)", "कविताएँ (282)" |
| 2 | Read them again on day 2 at the same tier and version | The values differ: "Books by Authors (95)", "Rhymes Corner (36)", "Learn a New Languages (119)", "कविताएँ (288)" |
| 3 | Run the suite against the second set | No test fails purely because a count or a plural changed — assertions read values live instead of hard-coding them |

**Locators:** id/title

## Open questions / gaps (do not invent elements)

1. **Wish a Book submission** — screen not opened during exploration; no locators exist in the report. Needs a recon pass before a test case can be written.
2. **Search no-result wording** — the global search empty state was never observed (only the section empty state was). Capture the exact text before asserting (TC-014, TC-103).
3. **Whitespace-only / padded queries** — no evidence in the report; confirm the trim rule (TC-017).
4. **In-list search with an empty query** — only a matching and a no-match query were observed; confirm whether an empty submit resets or keeps the current list (TC-081).
5. **Search minimum length** — the spec says 3 characters and the placeholder says 3, but the app returned results for 2 (TC-011). Decide which is correct before automating as a pass/fail.
6. **Field maximum lengths** — no max length is documented for search, name, mentor name or district (TC-018, TC-084, TC-136, TC-140). Record the observed limits.
7. **Edit Profile write path** — verified 2026-12-15: the Age Group dropdown opens and saves with no OTP (TC-139). The phone/email OTP flow for changing those fields is still unmapped (TC-133, TC-135, TC-140).
8. **Age tiers other than 8 to 11 Years** — verified 2026-12-15 across all four tiers (TC-006, TC-008, TC-009, TC-139). Remaining unknown: whether the Kavitaye title difference is intended (TC-009b).
9. **Kavitaye default** — spec §1 says “No”, the §3 field rule says “Language only”, while the section behaves as if age+language+genres are preset; the app must be changed, not the test (TC-031).
10. **Book Type (Audio + Animation)** — the feature is absent, so TC-029/TC-030 are currently blocked.
11. **Share / Save / Download / Delete** — destructive or external side effects were never exercised; expectations are assumptions from platform convention (TC-095, TC-096, TC-097, TC-102, TC-152).
12. **Offline and slow-network behaviour** — never tested (TC-111, TC-171, TC-172).
13. **Drawer destinations** (About, Categories, Partners, ReP in the News, Digital Resources) — entries exist but the screens were not opened; add them to the report and catalog (TC-151).
14. **Popular Books monthly refresh** and **Newly Added 90-day window** — need backend control or a month boundary (TC-052, TC-060).
15. **Author/Publisher landing search** — the fields and their placeholder were observed, but no query was ever run; the expectations in TC-077 exceed the evidence and need a recon pass.
16. **Meri Pustake search** — no-match wording and list-reset behaviour are unknown (TC-103).
17. **Blocking modal** — the "Your Selected Book Languages" pop-up blocks taps but is absent from the text hierarchy (`id/popUp`/`id/imageViewCross` appear only in the raw dump). Every Home-level case must dismiss it first; see TC-183.
18. **Section titles/counts are server-driven** — same version (NDL.3.5.7) showed different shelf names/counts on 2026-12-10 vs 2026-12-15 (Authors 98→95, Rhymes 42→36, Kavitaye 282→288, "Learn New Language"→"Learn a New Languages"). Assert names loosely and read counts live.
