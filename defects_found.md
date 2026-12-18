# Defects found by the automation suite

**Date:** 2026-12-18
**App:** Rashtriya e-Pustakalaya `NDL.3.5.7`
**Device:** `emulator-5554` (Android 17 / API 37)
**Profile:** Age Group 8 to 11 Years
**How:** observed by the Appium suite in `mobile-tests/`. Every entry below is an
assertion that failed while the test itself was verified to read the right thing —
values in `Evidence` are quoted from the run logs.

Severity is about user impact, not about how loudly the test failed.

---

## D-1 — Filter sheet preselects one language instead of the profile's six

| | |
|---|---|
| **Cases** | TC-020, TC-028 |
| **Severity** | High |
| **Where** | Popular Books → View All → Book Filter → Languages |

**Expected:** All profile languages preselected (English, Assamese, Bodo, Dogri,
Gujarati, Kannada).
**Actual:** Only `Hindi` is checked.

**Evidence:** `checkedOptions()` returned `["Hindi"]`; the assertion expected the
six profile languages (`- Expected - 6 / + Received + 1`).

**Impact:** The default catalogue view silently hides almost everything the user
asked for. Hindi is not even in this profile's selected languages.

---

## D-2 — "Reset All" closes the sheet instead of clearing selections

| | |
|---|---|
| **Cases** | TC-024 |
| **Severity** | Medium |
| **Where** | Book Filter → Reset All |

**Expected:** Selections clear, sheet stays open.
**Actual:** Sheet closes; nothing is cleared.

**Evidence:** after tapping Reset All, `isOpen()` returned `false`.

**Impact:** Users cannot reset filters; reopening shows the old selection again.

---

## D-3 — Book Type filter has no "Animation" option

| | |
|---|---|
| **Cases** | TC-029 |
| **Severity** | Medium |
| **Where** | Book Filter → "Audio books" category |

**Expected:** Both Audio and Animation options (product spec §3).
**Actual:** Category exists but only exposes "audio books"; no Animation option.

**Evidence:** option labels read `"audio books"`; the assertion for `animation`
failed.

---

## D-4 — Section filter sheets expose facets the spec says are fixed

| | |
|---|---|
| **Cases** | TC-032, TC-036, TC-037, TC-038 |
| **Severity** | Medium |
| **Where** | Exam Warriors, Books by Age Group → tier listing, ReadSmart, Rhymes Corner |

| Listing | Facet that should be hidden | Observed |
|---|---|---|
| Exam Warriors | Genres | Genres category present |
| Books by Age Group → tier | Age Group | Age Group category present |
| ReadSmart | Genres | Genres category present |
| Rhymes Corner | Age Group | Age Group category present |

**Impact:** Users can filter on a facet the section already fixes, producing empty
or contradictory results instead of a coherent list.

---

## D-5 — Player back arrow is labelled "Profile"

| | |
|---|---|
| **Cases** | TC-162 |
| **Severity** | Medium (accessibility) |
| **Where** | ReadSmart video player → top-left back arrow |

**Expected:** `content-desc` of `id=back` is "Back" or "Navigate up".
**Actual:** `content-desc="Profile"`.

**Evidence:** `ImageView id="back" cd="Profile"` read directly from the player
hierarchy.

**Impact:** A screen-reader user hears "Profile, button" and is taken back to the
listing instead. The button works; only its spoken name is wrong.

---

## D-6 — All book covers share one accessibility label

| | |
|---|---|
| **Cases** | TC-093 |
| **Severity** | Medium (accessibility) |
| **Where** | Any book grid (`id=bookphoto`) |

**Expected:** Each cover carries its own title/author label.
**Actual:** One label repeated across every cover (1 distinct value across 5 cards).

---

## D-7 — All gallery images share one accessibility label

| | |
|---|---|
| **Cases** | TC-113 |
| **Severity** | Low (accessibility) |
| **Where** | Snapshots → event detail gallery |

**Expected:** Distinct caption per image.
**Actual:** One repeated label (1 distinct value).

---

## D-8 — Author/Publisher filter icon is not labelled "Filter"

| | |
|---|---|
| **Cases** | TC-181 |
| **Severity** | Low (accessibility / testability) |
| **Where** | Author and Publisher book listings |

**Expected:** `content-desc` of `id=img_filter` is "Filter".
**Actual:** a different word (the exploration report recorded `"audio"`).

---

## D-9 — Age Group changes do not persist (BLOCKER)

| | |
|---|---|
| **Cases** | TC-006, TC-008, TC-009b, TC-139 |
| **Severity** | **High — blocks four cases** |
| **Where** | Profile → Edit Profile → Age Group → Update |

**Expected:** After Update, the profile shows the new tier and Home reflects it.
**Actual:** The dropdown accepts the new value and Update fires a Toast, but after
a relaunch the profile still shows `8 to 11 Years`.

**Evidence:** reproduced through the app UI, through raw `adb shell input` taps,
and after a force-stop + relaunch. `genderDropdown` and `mentor_type_dropdown` are
both empty on this profile, which looks like a required-field validation failure
that is not surfaced to the user.

**Impact:** Age targeting cannot be exercised end to end. **This is the one that
needs a product decision:** either surface the validation error, or confirm which
fields must be filled. The suite deliberately does not fill other profile fields,
because the agreed test rule is "only Age Group may be changed".

---

## Needs confirmation

- **TC-021** (filter one language returns only that language) failed on the
  "every opened book is English" assertion. The preset defect in D-1 can explain
  it, but the cause is not isolated yet.
- **TC-161** (play/pause toggles) — the label stayed `"Play"` after tapping. Could
  be the control, or a video that had not started. Not yet isolated.

---

## Correctly passing at the time of writing

`home` 8/8, and 59 of 90 executed assertions green overall. See
`mobile-tests/spec-results.txt` and `mobile-tests/logs/` for the raw runs.