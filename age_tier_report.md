# Age-Tier Verification — Rashtriya e-Pustakalaya (Android)

- **Date:** 2026-12-15
- **Device:** `Medium_Phone_API_37.0` emulator (sdk_gphone64_x86_64, Android 17 / API 37), screen 1080×2400
- **App:** `national.digital.library` — **Version : NDL.3.5.7** (read from the drawer, `id/app_version`)
- **Account:** dedicated test account (Meharpreet Singh). Only the **Age Group** field was changed.
- **Tooling:** Mobile MCP (`mobile_*` tools) for taps, element reads and screenshots.
- **Execution note:** the emulator was closed and reopened once mid-run; the app was relaunched and the session continued. Nothing else was changed.

---

## 1. Starting state and final restored state

| Point | Age Group | Evidence |
|---|---|---|
| Starting state (as instructed) | **8 to 11 Years** | Profile, `id/age_group` = "Age Group: 8 to 11 Years" — `age_00_edit_profile.png` (Edit Profile shows the field value) |
| Tiers exercised in order | 3 to 8 Years → 11 to 14 Years → Young Adults → 8 to 11 Years | See §3 |
| Final restored state | **8 to 11 Years — CONFIRMED** | Profile, `id/age_group` = "Age Group: 8 to 11 Years"; re-verified after an app relaunch — `age_final_profile.png`, `age_restored_profile.png` |

The final value was read back from the Profile screen after relaunch, not just assumed from the field value.

---

## 2. Dropdown behaviour (Step A)

**Result: the Age Group dropdown now opens and every option is selectable.** This contradicts the 2026-12-10 note that it did not open.

| Item | Result |
|---|---|
| Control | `AutoCompleteTextView id/agegroup_dropdown` (not a Spinner, which is why a plain tap on the *row* does nothing) |
| How it opens | 1 tap on `id/agegroup_dropdown` → list appears immediately |
| Options (exact text, note the trailing spaces) | `3 to 8 Years ` · `8 to 11 Years ` · `11 to 14 Years ` · `Young Adults ` |
| Option node | `android:id/text1` (CheckedTextView) — shared id for all four, text is the only discriminator, same shared-id problem as the drawer rows |
| Selectable | Yes — tapping an option closes the list and writes the value into the field |
| Taps/steps to select | 1 tap to open + 1 tap on the option |
| Long-press | Not needed; not performed (Step A succeeded on the first tap, so the fallback path was not used) |
| Evidence | `age_00_dropdown_tap1.png` (list open), `age_00_dropdown_open.png`, `age_3_8_01_dropdown_selected.png` (field shows the new value) |

**Keyboard/back quirk (observed):** after picking an option, the **first system Back closes the dropdown/IME layer and leaves you on Edit Profile**; a second Back returns to Profile. During automation this looked like "Update did nothing" until the second Back.

---

## 3. Update / verification flow

- **Update (`id/submitbutton`) required no OTP, no CAPTCHA and no verification prompt at any tier.**
- The Edit Profile screen shows static hints labelled **"OTP sent to"** next to **Email** and **Phone Number**; they are always present and were **not** triggered by an Age Group change (they are the hint labels for those two fields, not a live prompt).
- No error dialog or unexpected confirmation appeared after any Update.
- Each tier was confirmed on the Profile screen (`id/age_group`) before moving on.
- After Update, the Profile screen sometimes still showed the previous value until the Profile screen was re-read/relaunched; a re-read always showed the new tier.

---

## 4. Per-tier results

Expected mapping (from the task): 3–8 → Exam Warriors hidden; 8–11 → all four visible; 11–14 and Young Adults → Exam Warriors + Kavitaye visible, ReadSmart + Rhymes hidden.

| Tier | Exam Warriors | ReadSmart | Rhymes Corner | Kavitaye | Popular Books filter presets (Age / Languages / Genres) | Notes |
|---|---|---|---|---|---|---|
| **3 to 8 Years** | **absent** | present (24) | present (36) | present — **"Poems / Poetry collection (288)"** | `3 to 8 Years` (1) / `Assamese, English` (2) / `Collaborative Literature, Fiction` (2) | 11 shelves; no Exam Warriors shelf at all |
| **11 to 14 Years** | present (14) | **absent** | **absent** | present — **"Poems / Poetry collection (288)"** | `11 to 14 Years` (1) / `Assamese, English` (2) / `Collaborative Literature, Fiction` (2) | 10 shelves |
| **Young Adults** | present (14) | **absent** | **absent** | present — **"Poems / Poetry collection (288)"** | `Young Adults` (1) / `Assamese, English` (2) / `Collaborative Literature, Fiction` (2) | 10 shelves |
| **8 to 11 Years** (restored) | present (14) | present (24) | present (36) | present — **"कविताएँ (288)"** | `8 to 11 Years` (1) / `Assamese, English` (2) / `Collaborative Literature, Fiction` (2) | 12 shelves; shelf title differs from the other three tiers |

**Verdict on visibility: no deviation from the expected table.** All four tiers behaved exactly as specified for Exam Warriors, ReadSmart, Rhymes Corner and Kavitaye presence.

### Full shelf lists (in on-screen order, as observed)

**3 to 8 Years (11)**
```
Popular Books (100)
Books by Language (20)
Newly Added Books (27)
Books by Genre (11)
Poems / Poetry collection (288)
Books by Age Group (4)
ReadSmart - Animated Books & Quiz (24)
Books by Authors (116)
Rhymes Corner (36)
Books by Publisher (31)
Learn a New Languages (119)
```

**11 to 14 Years (10)**
```
Popular Books (100)
Books by Language (22)
Newly Added Books (27)
Books by Genre (19)
Poems / Poetry collection (288)
Books by Age Group (4)
Books by Authors (159)
Exam Warriors – A Journey to Stress-Free Exams (14)
Books by Publisher (33)
Learn a New Languages (119)
```

**Young Adults (10)**
```
Popular Books (100)
Books by Language (22)
Newly Added Books (27)
Books by Genre (18)
Poems / Poetry collection (288)
Books by Age Group (4)
Books by Authors (185)
Exam Warriors – A Journey to Stress-Free Exams (14)
Books by Publisher (87)
Learn a New Languages (119)
```

**8 to 11 Years (12)**
```
Popular Books (100)
Books by Language (21)
Newly Added Books (27)
Books by Genre (16)
कविताएँ (288)
Books by Age Group (4)
ReadSmart - Animated Books & Quiz (24)
Books by Authors (95)
Exam Warriors – A Journey to Stress-Free Exams (14)
Rhymes Corner (36)
Books by Publisher (22)
Learn a New Languages (119)
```

### Books by Age Group landing

All four tiers showed the same four tiles: **3 to 8 Years · 8 to 11 Years · 11 to 14 Years · Young Adults** (`id/item_text`).

### Popular Books filter sheet

All four tiers showed the same four categories — **Age Group, Languages, Genres, Audio books** — with counts **1 / 2 / 2**. There is still no "Book Type" category and no Animation option.

- **Age Group preset tracks the profile correctly at every tier** (3–8, 11–14, Young Adults, 8–11 all matched).
- **Languages preset is `Assamese, English` at every tier**, i.e. 2 of the profile's 6 languages (profile: English, Assamese, Bodo, Dogri, Gujarati, Kannada).
- **Genres preset is `Collaborative Literature, Fiction` at every tier**, although Popular Books should have no genre default.

---

## 5. Differences from the expected table / defects

1. **No visibility deviations found.** The expected 3–8 / 8–11 / 11–14 / Young Adults mapping matched on every tier (see §4).
2. **DEFECT — filter presets are not the profile values** (unchanged from the 2026-12-10 finding): at every tier, Popular Books opens with Languages = Assamese + English (2 of 6) and Genres = Collaborative Literature + Fiction. Age Group is the only preset that follows the profile. This also breaks the "Rhymes Corner: language-only default" rule, since the shared preset applies there too.
3. **DEFECT (test-blocking) — the Kavitaye shelf title depends on the age tier.** At 8–11 the shelf reads **"कविताएँ (288)"**; at 3–8, 11–14 and Young Adults it reads **"Poems / Poetry collection (288)"** — same count, different label. Any test that locates the Kavitaye shelf by text (TC-002, TC-009 in `test_cases.md`) will fail at three of the four tiers.
4. **DEFECT — the "Your Selected Book Languages" modal re-appears and blocks input.** It reappears when the app is resumed/relaunched and swallows taps: taps on Home shelf "View All" were silently swallowed while the text hierarchy did **not** list the dialog (it only appears in the raw hierarchy as `id/popUp` / `id/imageViewCross`). This is also an accessibility defect: screen readers / UiAutomator text dumps cannot see the blocking layer. A "Notification Permission Required" alert follows it after dismissal.
5. **Label drift at the same app version and same tier (observed):** on 2026-12-10 the 8–11 Home showed "Learn New Language (119)", "कविताएँ (282)", "Books by Authors (98)", "Rhymes Corner (42)"; on 2026-12-15 at the same tier it shows "Learn a New Languages (119)", "कविताएँ (288)", "Books by Authors (95)", "Rhymes Corner (36)". Version is identical (NDL.3.5.7). Section names/counts therefore appear to be **server-driven** (inferred, not proven).
6. **Not a defect:** the Age Group dropdown opens and saves correctly; the earlier 2026-12-10 "dropdown does not open" note was probably caused by tapping the label row (`id/tv_age_group`) instead of the field (`id/agegroup_dropdown`).

---

## 6. Unexpected behaviour, crashes, freezes

| Event | What happened | Assessment |
|---|---|---|
| Stray modal pop-up | "Your Selected Book Languages" popped up repeatedly; taps did not reach the Home shelf "View All"; the text hierarchy did not show the dialog | App/UX defect (see 4). Not a freeze — dismissing it restored Home immediately |
| Notification permission alert | Appeared after closing the pop-up | Expected Android prompt; dismissed with Cancel, nothing granted |
| Emulator screen off / hierarchy unavailable | `mobile_list_elements_on_screen` returned no hierarchy once; `HOME` + relaunch recovered it | Environment, not the app; no ANR |
| App relaunch | Splash → Home; pop-up again; dismissed | Normal |
| Back-button quirk on Edit Profile | First Back closed the dropdown/IME and stayed on Edit Profile; the second Back went to Profile | UX quirk worth a ticket; caused one misleading "Update did nothing" result |
| OTP / CAPTCHA | None appeared on any Age Group change | As required by the safety rules — no bypass attempted |
| Crash reports | `mobile_list_crashes` returned only `com.google.android.bluetooth` entries dated 09:51 and 10:38 | **No app crash logged** |

---

## 7. Observed vs inferred

| Statement | Type |
|---|---|
| Dropdown opens on one tap and offers exactly four options; each is selectable | **Observed** |
| Age Group changes save with no OTP/CAPTCHA and are reflected on Profile | **Observed** (4/4 tiers) |
| Exam Warriors hidden at 3–8; present at 8–11, 11–14, Young Adults | **Observed** |
| ReadSmart and Rhymes hidden at 11–14 and Young Adults; present at 3–8 and 8–11 | **Observed** |
| Kavitaye present at all four tiers, labelled "Poems / Poetry collection" at three tiers and "कविताएँ" at 8–11 | **Observed** |
| Shelf lists and counts in §4 | **Observed** (one full scroll per tier) |
| Popular Books preset = profile age + Assamese/English + 2 genres at every tier | **Observed** |
| Filter sheet has no Book Type/Animation category | **Observed** |
| The pop-up blocks taps and is invisible to the text hierarchy | **Observed** (taps had no effect while `id/popUp` was present in raw) |
| Section titles/counts are server-driven | **Inferred** — same version, different titles/counts, no app update |
| The Kavitaye title change is intentional localisation by tier | **Inferred / unknown** — needs a product answer; flagged as a defect for test stability |
| First Back only closes the dropdown layer | **Observed** once; may be IME-related |
| Crash absence | **Observed** via `mobile_list_crashes` (only Bluetooth system entries) |

---

## 8. Screenshots

Naming: `age_<tier>_<nn>.png` in `screenshots/age-tiers/`.

| File | Content |
|---|---|
| `age_00_edit_profile.png` | Edit Profile at the starting 8–11 state |
| `age_00_dropdown_tap1.png`, `age_00_dropdown_open.png` | Age Group dropdown open (4 options) |
| `age_3_8_01_dropdown_selected.png` | 3–8 selected in the field |
| `age_3_8_02_profile.png` | Profile showing "Age Group: 3 to 8 Years" |
| `age_3_8_04_home_top.png` | Home, top (3–8) |
| `age_3_8_05_home_shelves.png` | Home at the ReadSmart / Rhymes area (3–8) |
| `age_3_8_06_age_tiles.png` | Books by Age Group tiles (3–8) |
| `age_3_8_07_popular_filter_presets.png`, `age_3_8_08_popular_genres.png` | Popular Books filter sheet (3–8) |
| `age_11_14_01_age_set.png`, `age_11_14_02_profile.png` | 11–14 selected / Profile |
| `age_11_14_04_home_shelves.png` | Home shelves (11–14) |
| `age_11_14_05_age_tiles.png`, `age_11_14_06_popular_filter.png` | Tiles + filter sheet (11–14) |
| `age_ya_01_age_set.png`, `age_ya_02_profile.png` | Young Adults selected / Profile |
| `age_ya_03_home_top.png` | Home, top (Young Adults) |
| `age_ya_05_age_tiles.png`, `age_ya_06_popular_filter.png` | Tiles + filter sheet (Young Adults) |
| `age_8_11_02_profile.png`, `age_8_11_03_home_top.png`, `age_8_11_04_home_shelves.png`, `age_8_11_05_age_tiles.png`, `age_8_11_06_popular_filter.png` | Restored 8–11 baseline |
| `age_final_profile.png`, `age_restored_profile.png` | Final confirmed 8–11 state |

**Screenshot gaps:** `age_11_14_03_home_top.png` and `age_ya_04_home_shelves.png` were captured while the modal pop-up overlay was up, so they are near-blank/obscured (≈15 KB). The corresponding Home data in §4 was read from the element hierarchy after dismissing the pop-up, so the data is sound but those two images should be retaken if a visual record is required. All other screenshots are normal.

---

## 9. Open questions

1. Is the Kavitaye shelf title meant to differ by age tier ("कविताएँ" only at 8–11)? If not, it is a defect; either way, tests must not depend on that text.
2. Are shelf titles/counts really server-driven (title and count drift at an unchanged version)? If yes, tests must read them dynamically.
3. Why is the "Your Selected Book Languages" modal invisible to the accessibility tree while blocking input? This is the single biggest automation hazard found in this pass.
4. Should the first Back on Edit Profile close the dropdown only? If intended, automation must press Back twice; if not, it is a navigation bug.
