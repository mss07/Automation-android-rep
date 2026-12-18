# Android App Exploration Report — Rashtriya e-Pustakalaya

> **Evidence rule:** “Observed” means seen directly in the emulator UI/hierarchy. “Inferred” means a conclusion drawn from observed behavior, not directly proven.
>
> **Privacy:** The signed-in profile exposes a real-looking name, email and phone number. These values are intentionally redacted in this report and screenshots are referenced, not reproduced as text.
>
> **Update 2026-12-10 — requirement mapping.** This report maps the app against the latest product spec,
> *Product Specification: App Filtering & Section Visibility Rules* (docx, §1–§4), which supersedes
> `requirement.md`. Pass conditions: profile Age Group **8 to 11 Years**, selected book languages
> **English, Assamese, Bodo, Dogri, Gujarati, Kannada**; app **NDL.3.5.7**; emulator `emulator-5554`.
> New evidence screenshots are prefixed `req_` in `screenshots/exploration/`. Everything in the mapping section
> was observed directly; items not re-verified are listed under *Areas not reached*.

## App overview

| Item | Value |
|---|---|
| App name | Rashtriya e-Pustakalaya (ReP) |
| Package | `national.digital.library` |
| Version | `NDL.3.5.7` (`versionCode 88`) — first install `NDL.3.5.6`, updated 2026-12-10 10:49:08 |
| SDK | `minSdk 32`, `targetSdk 37` |
| Install/update time | 2026-12-09 11:01:49 (first install); updated 2026-12-10 10:49:08 |
| Device | `sdk_gphone64_x86_64` emulator (`emulator-5554`), Android 17 / API 37 |
| Purpose (observed) | Digital library for browsing books by language/genre/age, reading/listening, ReadSmart animated books, events (“Snapshots”), reading rewards, and a signed-in profile. |
| Launch state | App opened already signed in; foreground activity `national.digital.library.ndlapp.HomeActivity`. No login/OTP/CAPTCHA encountered. |

Screenshots are in `screenshots/exploration/`.

---

## Requirement mapping (product spec docx) — observed 2026-12-10

Pass profile: Age Group **8 to 11 Years**, selected book languages **English, Assamese, Bodo, Dogri, Gujarati, Kannada**.
App **NDL.3.5.7**, `emulator-5554`. Method: open each section's **View All**, accept any in-section landing, record
whether a filter icon exists, open the sheet, expand every category and read the checked options; then sample the
listing content. Screenshots are `req_*` in `screenshots/exploration/`.

### A. Filter sheet per listing

Required column is the **updated spec** in
`Product Specification_ App Filtering & Section Visibility Rules (1).docx`, §3
(“Book Type (Audio + Animation Filters)” is the fourth category). The previous `requirement.md` is superseded.

| Listing opened from | Filter icon on landing | Filter icon on list | Categories in the sheet (observed) | Preselected at open (observed) | Required by the spec §3 | Verdict |
|---|---|---|---|---|---|---|
| Popular Books → View All | n/a | Yes | Age Group, Languages, Genres, Audio books | Age 8–11; Lang Assamese+English; Genres Collaborative Literature+Fiction | Age, Lang, Genres, **Book Type**; defaults = profile age + language | Audio-or-Animation category incomplete; preset wrong (see B) |
| Newly Added Books → View All | n/a | Yes | Age Group, Languages, Genres, Audio books | same preset | same as Popular | same as Popular |
| Books by Language (landing) | **No** | — | — | — | no filter on landing | Pass |
| Books by Language → English | — | Yes | Age Group, Genres, Audio books | same preset | Age, Genres, Book Type (language hidden) | Audio-or-Animation incomplete; preset wrong |
| Books by Genre (landing) | **No** | — | — | — | no filter on landing | Pass |
| Books by Genre → Fiction | — | Yes | Age Group, Languages, Audio books | same preset | Age, Lang, Book Type (genre hidden) | Audio-or-Animation incomplete; preset wrong |
| Books by Age Group (landing) | **No** | — | — | — | no filter on landing | Pass |
| Books by Age Group → 3 to 8 Years | — | Yes | Languages, Genres, Audio books | same preset | Lang, Genres, Book Type (age hidden) | Categories OK; preset wrong (spec says None) |
| Books by Authors (landing) | **No** | — | — | — | no filter on landing | Pass |
| Books by Authors → A. A. Milne | — | Yes (`img_filter`, content-desc **"audio"**) | Age Group, Languages, Genres, Audio books | same preset | Age, Lang, Genres, Book Type + profile age+language defaults | Audio-or-Animation incomplete; preset wrong values |
| Books by Publisher (landing) | **No** | — | — | — | no filter on landing | Pass |
| Books by Publisher → ACK - Amar Chitra Katha | — | Yes (`img_filter`, content-desc **"audio"**) | Age Group, Languages, Genres, Audio books | same preset | Age, Lang, Genres, Book Type + profile defaults | Audio-or-Animation incomplete; preset wrong values |
| कविताएँ (Kavitaye) → View All | n/a | Yes | Age Group, Languages, Genres, Audio books | same preset; **28 languages offered** (the full app list); no Kavitaye-only genre | Age, Lang, Genres = “Kavitayein only (fixed)”, **no Book Type**, **no defaults** (rule text: “Language filter only”, listing only section languages) | **Fail** — language list is not Kavitaye-scoped (28 vs the section), Genre is the shared genre list, Book Type present, presets set |
| Exam Warriors → View All | n/a | Yes | Languages only | Lang Assamese+English | Language only (section-scoped, profile language pre-selected); Age fixed 8+, Genre fixed Self-Help, no Book Type | Categories and the 13-language section-scoped list match; preset is not the profile language |
| Learn New Language → View All | n/a | **No filter icon** | — | — | no filter control at all | **Pass** |
| ReadSmart → View All | n/a | Yes | Age Group, Languages, Genres, Audio books | same preset | Age fixed 3–11 (no age filter UI), Lang, **Book Type**, no Genres, no defaults | **Age + Genres categories shown, Audio-or-Animation incomplete, preset set** |
| Rhymes Corner → View All | n/a | Yes | Age Group, Languages, Genres, Audio books | same preset | Age fixed 3–8 (no age filter UI), Lang, Genres = rhymes, Book Type; §1 default = language | **Age category shown; preset is not a language-only default; Book Type incomplete** |
| Global Search results ("the") | n/a | Yes | Age Group, Languages, Genres, Audio books | same preset | Age, Lang, Genres, Book Type, **nothing preselected** | **Audio-or-Animation incomplete, presets set** |

Evidence: `req_sheet_popular.png`, `req_sheet_newly_added.png`, `req_sheet_language_english.png`,
`req_sheet_genre_fiction.png`, `req_sheet_age_3_8.png`, `req_sheet_author.png`, `req_sheet_publisher.png`,
`req_sheet_kavitaye.png`, `req_sheet_exam_warriors.png`, `req_sheet_readsmart.png`, `req_sheet_rhymes.png`,
`req_sheet_global_search.png`, `req_landing_*.png`.

**Spec internal conflicts found while mapping** (each needs a product decision):

1. §3 table gives Kavitaye Age + Languages + a fixed “Kavitayein only” genre, while the §3 rule text says
   “Display Language filter only”. The app matches neither (§3 table would still be a fail because the genre
   list is not the Kavitaye-only set and the preset is not “None”).
2. §3 table says Rhymes Corner defaults = **None**, while §1 says the Rhymes Corner default filter = **language**.
3. §3 gives Exam Warriors no Book Type, while §4/§5 keep asking for an Animation filter for Exam Warriors.

### B. Default filter presets (spec §1)

The updated spec says defaults are the user's **explicit profile choices: age group & language(s)** (no genres).

Every sheet that has categories opens with **the same four values**, in every section:

- Age Group: **8 to 11 Years** (1 selected)
- Languages: **Assamese, English** (2 selected)
- Genres: **Collaborative Literature, Fiction** (2 selected)
- Audio books: none

The signed-in profile's *Your Selected Book Languages* are **English, Assamese, Bodo, Dogri, Gujarati, Kannada**
(6 values, `req_profile.png`), so the sheet's language preset is not the profile's languages. **Reset All**
(its id is `btnCancel`) closes the sheet instead of clearing anything; reopening any section restores the same
preset. So the preset is a persisted selection, not the profile values.

| Section | Spec §1 default | Observed |
|---|---|---|
| Popular Books, Newly Added Books, Exam Warriors | Yes | Preset exists but ≠ profile (age matches, languages do not) |
| Books by Authors, Books by Publisher | Yes (Decision) | Preset exists but ≠ profile |
| Rhymes Corner | **language** | Shared preset (age + 2 languages + 2 genres) — language is not the only preset |
| Books by Language, Books by Genre, Books by Age Group, Kavitaye, ReadSmart, Global Search | No | A preset is present anyway |
| Learn New Language | no filter sheet at all | Pass — no filter icon |

### C. Section visibility by age group (spec §2)

Home shelf order observed at **Age Group 8 to 11 Years** (all present unless noted):

`Popular Books (100)` · `Books by Language (21)` · `Newly Added Books (27)` · `Books by Genre (16)` ·
`कविताएँ (282)` · `Books by Age Group (4)` · `ReadSmart - Animated Books & Quiz (24)` · `Books by Authors (98)` ·
**`Exam Warriors – A Journey to Stress-Free Exams (14)`** · `Rhymes Corner (42)` · `Books by Publisher (22)` ·
`Learn New Language (119)`

| Section | 8–11 Years (spec §2) | 8–11 Years observed | Verdict |
|---|---|---|---|
| Popular, Language, Newly Added, Genre, Age Group, Authors, Publisher, Learn New Language, Kavitaye | Yes | Present | Pass |
| Exam Warriors | **Yes** (the updated docx changed this from No to yes) | Present | Pass |
| ReadSmart, Rhymes Corner | Yes | Present | Pass |
| Global Search | always reachable | Present | Pass |

Other age groups (3–8, 11–14, Young Adults) were not re-verified in this pass (see *Areas not reached*).

### D. Data-rule evidence (spec §4)

| Rule | Observed | Verdict |
|---|---|---|
| Books by Language lists **every** language, including unselected ones | 21 language tiles with counts (English 583 … Kashmiri 4) while the profile has 6 languages | Pass |
| Global Search ignores the profile's language/age filters | Query `the` returned English, Kannada (`ಗೀಜನ ಹಕ್ಕಿಯ ಗೂಡು`) and Hindi (`कहानी दो कुत्तों की`) results | Pass |
| Global Search needs **at least 3 characters** | The 2-character query `th` returned results (`req_search_2chars.png`) | **Fail** |
| Newly Added Books: chronological, **up to 90 days** | Listing is newest-first (Hamlet, Canterbury Tales, Time Management…); the 90-day window is server-side and was not inspected | Partly observed |
| An Exam Warriors book must not appear in Newly Added Books | In-list search `Exam` inside Newly Added returned the empty state | Pass |
| Exam Warriors: 8+ only, genre Self-Help, no genre filtering | Listing exposes **EBOOKS** / **ANIMATED BOOKS** tabs (`tabLayout`); the sheet offers Language only and no Book Type | Animation as a **filter** still absent (spec §3 Book Type) |
| Kavitaye has no age-group filtering, min 10 items | Kavitaye card count 282 (largest shelf) — consistent, server logic not inspected | Not proven |
| Rhymes Corner / ReadSmart: 3–8 / 3–11 only, no internal age filtering | Both sections present at 8–11 | Pass (visibility) |
| At least 10 books per section | Every section sampled had ≥10 items | Pass |
| Empty state exists when a filtered section has no books | `Books are not available!` / `Currently, book are not available. Try again later.` + `Refresh` (`req_empty_state_newly_added.png`) | Observed |

### E. Open gaps vs the updated spec

| Gap | Status 2026-12-10 |
|---|---|
| **Book Type (Audio + Animation) filter** | **Open** — the sheet still has an “Audio books” category whose only option is `Audio Books`; there is no Animation option anywhere. Required by spec §3 for Popular, Newly Added, Language, Genre, Age Group, Authors, Publisher, ReadSmart, Rhymes, Global Search. |
| **Kavitaye sheet** | **Open** — app shows Age + Languages + the shared Genres list + Audio books, with presets; the Languages category offers **28 languages (the whole app list)** instead of only the languages present in Kavitaye (`req_sheet_kavitaye_languages_all.png`). Spec wants Language (or per the §3 table Age + Language + a Kavitaye-only genre), no Book Type, no presets. |
| **Exam Warriors language scoping** | **Pass** — its sheet lists **13 languages** that match the section's books (`req_sheet_exam_warriors_languages_all.png`); only the preset is wrong. |
| **Default presets** | **Open** — every sheet carries the same non-profile preset (issues 13/14). |
| **Rhymes Corner default = language** | **Open** — the shared preset applies instead of a language-only default. |
| **Exam Warriors visibility** | **Fixed/confirmed** — visible at 8–11 Years, which the updated spec now requires. |
| **Learn New Language filter** | **Fixed** — no filter icon. |
| **Animation filter wording in the old `requirement.md` §5** | Superseded — the docx folds Audio + Animation into one “Book Type” category. |

---

## Screen inventory

| Screen | Navigation path | How to get back | Key elements / notes |
|---|---|---|---|
| Home | Launch app | n/a | Banner carousel, quote card, Quick Actions (All/Languages/Genres), Popular Books shelf, top bar menu, search, Wish a Book, settings, bottom navigation, Chat Bot. |
| Search results | Tap Home search bar, type ≥3 chars, press Enter | Back arrow or system Back | Search field, filter icon, results grid, book cards. |
| Book Detail | Tap any book cover/title | “Navigate up” or system Back | Cover, title, rating, author, publisher, Share Book, Save Book, summary, pages/year/age/language/genre/downloads, Download Now. |
| Book Filter (bottom sheet) | Filter icon on a list/search screen | Tap outside sheet or system Back | Age Group / Languages / Genres / Audio books categories, option checkboxes, Reset All, Apply. |
| Books by Language | Home → Books by Language → View All | “Navigate up” | Grid of language cards with native name and book count. No filter icon on this landing. |
| Language book list | Books by Language → tap a language | “Navigate up” | Search bar, filter icon, horizontal language chips, book grid. |
| Books by Genre | Home → Books by Genre → View All | “Navigate up” | Genre cards with book counts. No filter icon on this landing. |
| Genre book list | Books by Genre → tap a genre | “Navigate up” | Search, filter, genre chips, book grid. |
| Books by Age Group | Home → Books by Age Group → View All | “Navigate up” | Four age-group cards. No filter icon on this landing. |
| Age-group book list | Books by Age Group → tap an age group | “Navigate up” | Age tabs, search, filter, book grid. |
| Newly Added Books | Home → Newly Added Books → View All | “Navigate up” | Search, filter, book grid. |
| Popular Books | Home → Popular Books → View All | “Navigate up” | Search, filter, book grid. |
| कविताएँ | Home → कविताएँ → View All | “Navigate up” | Search, filter, poetry book grid. |
| ReadSmart list | Home → ReadSmart - Animated Books & Quiz → View All | “Navigate up” | Search, filter, animated-book grid. |
| ReadSmart player | ReadSmart list → tap a book | Player back arrow | Landscape video player, Read More, play/pause, seek, 5s/15s skip, settings. |
| Rhymes Corner | Home → Rhymes Corner → View All | “Navigate up” | Search, filter, rhyme book grid. |
| Books by Authors | Home → Books by Authors → View All | “Navigate up” | Author cards («Explore Reads»), plus a “Search Authors” field. No filter icon on the landing. Opening an author gives an **Author** listing (search “Search Author Books” + filter icon whose `content-desc` is “audio”). |
| Books by Publisher | Home → Books by Publisher → View All | “Navigate up” | Publisher cards with book counts, plus a “Search Publishers” field. No filter icon on the landing. Opening a publisher gives a **Publisher** listing (search + filter icon whose `content-desc` is “audio”). |
| Exam Warriors | Home → Exam Warriors – A Journey to Stress-Free Exams → View All | “Navigate up” | EBOOKS / ANIMATED BOOKS tabs, search, filter icon; the sheet has a **Languages** category only. Visible although the profile age is 8 to 11 Years. |
| Learn New Language | Home → Learn New Language → View All | “Navigate up” | Title is “Learn New Languages”; book grid with search, **no filter icon**. |
| Meri Pustake | Bottom nav → Meri Pustake | Bottom nav / system Back | Search, saved/downloaded books, progress percentage, delete icon per book. |
| Snapshots | Bottom nav → Snapshots | Bottom nav / system Back | Year header, event cards with image, name, location, date. Loading state “Fetching Data…”. |
| Snapshot detail | Snapshots → tap event card | “Navigate up” | Grid of event gallery images; no captions or alt text. |
| Rewards | Bottom nav → Rewards | Bottom nav / system Back | “No Badges Earned Today!”, total reading minutes, total badges, All Time spinner, badge cards (Tortoise/Rabbit/Horse/Tiger). |
| Profile | Bottom nav → Profile | Bottom nav / system Back | Avatar, Edit Profile, name/email/phone/age group, statistics, reading session, selected languages, settings icon. |
| Navigation drawer | Hamburger menu on Home/other tabs | Tap outside drawer or system Back | Profile header, reading sessions count, Home, About, Categories, Partners, Learn New Languages, Wish a Book, ReP in the News, Digital Resources, Share App, Rate Us, version. |

### Screenshots

- `home_01.png`, `home_02.png`
- `search_01.png`, `search_results_01.png`
- `book_detail_01.png`, `book_detail_02.png`
- `filter_sheet_01.png`
- `books_by_language_01.png`
- `meri_pustake_01.png`
- `snapshots_01.png`, `snapshot_detail_01.png`
- `rewards_01.png`
- `profile_01.png`
- `drawer_01.png`
- `newly_added_filtered_01.png`, `fiction_filtered_01.png`

Requirement-mapping pass (2026-12-10), prefixed `req_`:

- Sheets: `req_sheet_popular.png`, `req_sheet_newly_added.png`, `req_sheet_language_english.png`,
  `req_sheet_genre_fiction.png`, `req_sheet_age_3_8.png`, `req_sheet_author.png`, `req_sheet_publisher.png`,
  `req_sheet_kavitaye.png`, `req_sheet_exam_warriors.png`, `req_sheet_readsmart.png`, `req_sheet_rhymes.png`,
  `req_sheet_global_search.png`
- Language scoping: `req_sheet_kavitaye_languages_all.png`, `req_sheet_exam_warriors_languages_all.png`
- Landings: `req_landing_language.png`, `req_landing_genre.png`, `req_landing_age.png`,
  `req_landing_authors.png`, `req_landing_publisher.png`
- Lists / state: `req_list_exam_warriors.png`, `req_exam_warriors_tabs.png`, `req_list_newly_added.png`,
  `req_author_listing.png`, `req_empty_state_newly_added.png`, `req_search_2chars.png`, `req_profile.png`

---

## Element catalog per screen

Locator preference: accessibility id/content-desc → resource-id → text → XPath. “Stable” means an explicit resource-id or content-desc; “fragile” means text-only, positional, or shared/generic ID.

### Home

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Hamburger menu | ImageView | `national.digital.library:id/menu_button` | Stable, but no content-desc |
| Greeting | TextView | `national.digital.library:id/app_name_tv_1` | Stable |
| Wish a Book | RelativeLayout / TextView | `id/rl_wish_book` / `id/tv_wish_book` | Stable |
| Settings | ImageView | `national.digital.library:id/settingsbutton` | Stable, but no content-desc |
| Search field | EditText | `national.digital.library:id/search_bar` | Stable |
| Change Language | ImageView | content-desc `Change Language` + `id/img_change_language` | Stable |
| Banner carousel | ViewPager | `national.digital.library:id/viewpager2` | Stable |
| Quote Read more | TextView | `national.digital.library:id/readMore` | Stable |
| Quick Action — All | FrameLayout / TextView | `id/mainCard` + text `All` | Fragile (repeated `mainCard`) |
| Quick Action — Languages | FrameLayout / TextView | text `Languages` | Fragile |
| Quick Action — Genres | FrameLayout / TextView | text `Genres` | Fragile |
| Section title | TextView | `id/title` + section text | Fragile (repeated per section) |
| Section View All | TextView | `id/view_more` + section context | Fragile (repeated) |
| Book cover | ImageView | `id/bookphoto` | Stable ID but content-desc is the placeholder “sample book name” |
| Bottom nav Home | FrameLayout | content-desc `Home` + `id/navigation_home` | Stable |
| Bottom nav Meri Pustake | FrameLayout | content-desc `Meri Pustake` | Stable |
| Bottom nav Snapshots | FrameLayout | content-desc `Snapshots` | Stable |
| Bottom nav Rewards | FrameLayout | content-desc `Rewards` | Stable |
| Bottom nav Profile | FrameLayout | content-desc `Profile` | Stable |
| Chat Bot | ImageView | content-desc `Chat Bot` + `id/chatIcon` | Stable |

### Search results

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Back | ImageView | content-desc `Back` + `id/img_back` | Stable |
| Search field | EditText | `id/search_bar` | Stable |
| Filter | ImageView | content-desc `Filter` + `id/img_filter` | Stable |
| Result card | RelativeLayout | `id/click_button` | Fragile (repeated) |
| Book title | TextView | `id/bookname` / text | Stable ID, text necessary to distinguish |
| Author | TextView | `id/authorname` | Stable ID |
| No-results/empty message | — | Not observed | — |

### Book Detail

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Navigate up | ImageButton | content-desc `Navigate up` | Stable |
| Cover | ImageView | content-desc `Cover Image` + `id/bookCover` | Stable |
| Title | TextView | `id/bookTitle` | Stable |
| Rating | RatingBar | `id/book_rating` | Stable |
| Author | TextView | `id/authorName` | Stable |
| Publisher | TextView | `id/publisherName` | Stable |
| Share Book | Button | `id/shareBook` | Stable; not exercised |
| Save Book | Button | `id/saveBook` | Stable; not exercised |
| Summary | TextView | `id/bookSummary` | Stable |
| Expand summary | ImageView | content-desc `Expand` | Stable |
| Pages / Year | TextView | `id/pages`, `id/year` | Stable |
| Age Group | TextView | `id/age_group` | Stable |
| Language | TextView | `id/language` | Stable |
| Genre | TextView | `id/genre` | Stable |
| Downloads | TextView | `id/download_count` | Stable |
| Download Now | Button | `id/btnStartReading` | Stable; not exercised |

### Book Filter bottom sheet

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Header | TextView | `id/tvFilterHeaderLeft` | Stable |
| Category title | TextView | `id/tvFilterTitle` | Stable |
| Category row | LinearLayout | `id/categoryContainer` + category text | Fragile (repeated) |
| Selected count | TextView | `id/tvSelectedCount` | Stable |
| Select All | CheckBox | `id/cbSelectAll` | Stable |
| Option row | LinearLayout | `id/optionContainer` + option text | Fragile (repeated) |
| Option checkbox | CheckBox | `id/cbOption` | Fragile (repeated; list reorders after selection) |
| Reset All | TextView | `id/btnCancel` | Stable ID, misleading name |
| Apply | TextView | `id/btnApply` | Stable |

### Books by Language landing

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Navigate up | ImageButton | content-desc `Navigate up` | Stable |
| Language card | CardView | `id/lang_card` | Fragile (repeated) |
| Language name | TextView | `id/cat_name` | Stable ID but repeated |
| Native name | TextView | `id/loc_name` | Stable ID but repeated |
| Book count | TextView | `id/book_count` | Stable ID but repeated |

### Book list (Popular / Newly Added / Language / Genre / Age / Poetry / ReadSmart / Rhymes / Learn)

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Navigate up | ImageButton | content-desc `Navigate up` | Stable |
| Search field | EditText | `id/search_bar` | Stable |
| Filter | ImageView | content-desc `Filter` + `id/img_filter` | Stable |
| Grid | GridView/RecyclerView | `id/recyclerview` | Stable |
| Book card | RelativeLayout | `id/click_button` | Fragile (repeated) |
| Book title | TextView | `id/bookname` | Stable ID |
| Author | TextView | `id/authorname` | Stable ID |
| Audio badge | ImageView | content-desc `audio` | Stable |
| Language/genre chip | LinearLayout | text only | Fragile |

### Meri Pustake

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Search | EditText | `id/search_bar` | Stable |
| Saved book card | CardView | `id/cv_main` | Fragile (repeated) |
| Book title | TextView | `id/bookname` | Stable ID |
| Author | TextView | `id/authorname` | Stable ID |
| Progress | TextView | `id/tv_percent` | Stable |
| Delete | ImageView | content-desc `Delete` + `id/delete_book` | Stable; destructive, not exercised |

### Snapshots

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Year header | TextView | `id/tvYearHeader` | Stable |
| Event card | CardView | `id/cardView` | Fragile (repeated) |
| Event image | ImageView | content-desc `Cover Image` + `id/imageThumb` | Stable |
| Event name | TextView | `id/tvEventName` | Stable ID |
| Location | TextView | `id/location` | Stable ID |
| Date | TextView | `id/eventDate` | Stable ID |

### Snapshot detail

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Navigate up | ImageButton | content-desc `Navigate up` | Stable |
| Gallery grid | GridView | `id/imageRecyclerView` | Stable |
| Gallery image | ImageView | content-desc `Gallery image` | Stable but duplicate label |

### Rewards

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Status text | TextView | `id/rewardText` | Stable |
| Total minutes | TextView | `id/minutes` | Stable |
| Total badges | TextView | `id/tv_total_badge` | Stable |
| Time filter | Spinner | `id/timeFilterSpinner` | Stable |
| Time filter value | TextView | `id/days_spinner` | Stable |
| Badge images/text | ImageView/TextView | `id/tortoiseImage`, `id/rabbitImage`, etc. | Stable |

### Profile

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Avatar | ImageView | content-desc `Profile` + `id/userphoto` | Stable |
| Edit Profile | TextView | `id/edit_profile` | Stable; not opened |
| Name | TextView | `id/text_username` | Stable; PII redacted |
| Email | TextView | `id/text_email` | Stable; PII redacted |
| Mobile | TextView | `id/phonetv` | Stable; PII redacted |
| Age group | TextView | `id/age_group` | Stable |
| Statistics values | TextView | `id/day_streak_value`, `id/longestStreakvalue`, etc. | Stable |
| Reading session | TextView | `id/reading_session_val` | Stable |
| Language buttons | Button | text only | Fragile |
| Settings | ImageView | `id/settingsbutton` | Stable, no content-desc; not opened |

### Edit Profile (opened read-only 2026-12-10)

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Header back | ImageView | `id/back` | Stable; content-desc is “Profile” |
| Title | TextView | `id/title` | Stable |
| Update | Button | `id/submitbutton` | Stable |
| Name value | TextView | `id/nametv` | Stable |
| Email field | EditText | `id/et_email` | Stable |
| Gender dropdown | Spinner | `id/genderDropdown` | Stable |
| Phone | TextView | `id/phonetv` | Stable; PII redacted |
| Date of birth | EditText | `id/etDob` | Stable |
| Age group dropdown | Spinner | `id/agegroup_dropdown` | Stable; tapping it did not open a list in this pass |
| Mentor type dropdown | Spinner | `id/mentor_type_dropdown` | Stable |
| Mentor name field | EditText | `id/etMentorName` | Stable |
| Zip code | EditText | `id/zipcodetv` | Stable |
| District field | EditText | `id/etDistrict` | Stable |
| Field labels | TextView | `id/tv_name`, `id/tv_email`, `id/tv_gender`, `id/tv_mobile`, `id/tv_dob`, `id/tv_age_group`, `id/tv_mentor_type`, `id/tv_mentor_name` | Stable |
| “OTP sent to …” hint | TextView | text only | Fragile |

### Navigation drawer

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Profile header | LinearLayout | `id/drawerHeader` | Stable |
| User name/email | TextView | `id/username`, `id/emailTxt` | Stable; PII redacted |
| Reading sessions | TextView | `id/vistor_count_value` | Stable (typo in ID) |
| Menu list | ExpandableListView | `id/navigation_recycler_view` | Stable |
| Menu items | TextView | `android:id/text1` + text | Fragile; shared Android ID |
| Version | TextView | `id/app_version` | Stable |

### ReadSmart player

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Header back | ImageView | `id/back` | Stable ID, **but content-desc is “Profile” — wrong** |
| Title | TextView | `id/title` | Stable |
| Read More | TextView | `id/readMore` | Stable |
| Player surface | FrameLayout | `id/playerView` | Stable |
| Play/Pause | ImageButton | content-desc `Play`/`Pause` | Stable |
| Seek bar | SeekBar | `id/exo_progress` | Stable |
| Settings | ImageButton | content-desc `Settings` | Stable |

### Requirement-mapping screens (2026-12-10)

| Element | Type | Best locator | Quality |
|---|---|---|---|
| Language card | CardView | `id/lang_card` | Repeated |
| Language name / native name / count | TextView | `id/cat_name`, `id/loc_name`, `id/book_count` | Stable IDs, repeated |
| Genre card | CardView | `id/cat_card` (`id/cat_img`, `id/cat_name`, `id/book_count`) | Repeated |
| Age-group tile | LinearLayout / TextView | `id/ll_main`, `id/item_text` | Repeated |
| Author card | CardView / Button | `id/cv_parent` → `id/btn_explore` (“Explore Reads”) | Repeated |
| Publisher card | CardView | `id/cv_parent` (details via `id/llDetails`, `id/bookname`, `id/tvBook`) | Repeated |
| Author/Publisher listing filter | ImageView | `id/img_filter` — **`content-desc` is “audio”, wrong** | Stable ID, wrong label |
| Exam Warriors tabs | HorizontalScrollView / TextView | `id/tabLayout`; items are TextView **without ids** (`EBOOKS` `selected="true"`, `ANIMATED BOOKS`), text only | Fragile |
| In-list search | EditText | `id/search_bar` | Stable |
| Empty state | TextView | text `Books are not available!` / `Currently, book are not available. Try again later.` + `Refresh` (no ids observed) | Fragile |
| Sheet category row | TextView | `id/tvCategoryName`, count `id/tvSelectedCount` | Stable |
| Sheet option | CheckBox / TextView | `id/cbOption` + `id/tvOption` in the same row (match by y) | Fragile, only rendered for the expanded category |

---


## User workflows

### 1. Launch and inspect Home
1. Launch app.
2. Observed Home with greeting, banner carousel, quote, Quick Actions, Popular Books, bottom navigation.
3. Result: Home loads successfully. No login wall.

### 2. Bottom navigation
1. Tap Meri Pustake → saved books list with progress and delete icons.
2. Tap Snapshots → loading “Fetching Data…”, then event list.
3. Tap Rewards → reading minutes, badges, time filter.
4. Tap Profile → signed-in profile with statistics and PII.
5. Tap Home → returns to Home.
6. Result: all five tabs reachable; state restored per tab. Observed.

### 3. Search
1. Tap search field.
2. Type `space`.
3. First attempt without IME submit left the field empty and showed default results (observed).
4. Re-tap field, type `space`, press Enter.
5. Result: field shows `space`; 10+ relevant results including “Space Mission of Bharat”, “Mandrake #14: Space Glitch”, “The Colour Out of Space”.
6. Open a result → Book Detail; back returns to results.
7. Result: search works with explicit submit. Observed.

### 4. Browse a category and open a book
1. Home → Books by Language → View All.
2. Result: language cards with native names and counts; no filter control on this landing.
3. Tap a language (e.g., English).
4. Result: language book list with search, filter, chips, and grid.
5. Tap a book.
6. Result: Book Detail with metadata; back returns to the list.
7. Observed.

### 5. Filter a list
1. Open any book list.
2. Tap filter icon.
3. Select a category (Age Group / Languages / Genres / Audio books).
4. Check an option.
5. Tap Apply.
6. Result: sheet closes; list may remain visually stale until the sheet is dismissed/re-entered; filter selections persist into other sections.
7. Observed; defects below.

### 6. Snapshots event gallery
1. Snapshots → tap an event card.
2. Result: event title screen with a grid of gallery images.
3. Back returns to Snapshots.
4. Observed.

### 7. ReadSmart
1. Home → ReadSmart → View All.
2. Tap a book.
3. Result: landscape video player with Read More.
4. Tap Read More → Book Detail with metadata.
5. Back twice returns to ReadSmart list.
6. Observed.

### 8. Profile (read-only)
1. Profile tab.
2. View name/email/phone/age, statistics, reading session, selected languages.
3. Did **not** open Edit Profile or settings.
4. Observed.

### 9. Requirement sweep: sheet per section (2026-12-10)
1. For each section in `requirement.md` §3, open View All (accept the landing), tap the filter icon.
2. Expand every category and read the checked options.
3. Result: categories match the requirement table for Language/Genre/Age/Authors/Publisher and for Exam Warriors; Kavitaye, ReadSmart, Rhymes and Global Search deviate (Genres present, Animation missing); every sheet carries the same preset (see *Issues 13/14*).
4. Observed.

### 10. Global search character threshold
1. Home search bar → tap the field again to focus → type `th` → Enter.
2. Result: results appear for a 2-character query (`req_search_2chars.png`); the requirement asks for 3.
3. Observed.

### 11. In-list search and section empty state
1. Newly Added Books → View All → tap the in-list search → type `Exam` → Enter.
2. Result: `Books are not available!` / `Currently, book are not available. Try again later.` / `Refresh` — no Exam Warriors book in the Newly Added pool. Observed.

---

## Candidate test scenarios

| # | Scenario | Preconditions | Steps | Expected result | Type |
|---|---|---|---|---|---|
| 1 | Search with exactly 3 characters | Home | Enter `abc`, submit | Results or empty state; no crash | Boundary |
| 2 | Search with 2 characters | Home | Enter `ab`, submit | Validation message “at least 3 characters” or no query | Negative |
| 3 | Search with empty input | Home | Submit empty | No search or clear validation | Negative |
| 4 | Search with special characters | Home | Enter `@#$`, submit | Safe handling; no crash | Negative |
| 5 | Search no-results | Home | Enter a nonsense 10-char string | Empty state with clear message | Negative |
| 6 | Filter one language | Any book list | Apply English | Every result metadata Language = English | Positive |
| 7 | Filter combined facets | Any book list | English + 8–11 + Fiction | Every result matches all three | Positive |
| 8 | Filter isolation | Two different sections | Apply filter in section A; open section B | Section B must not inherit A’s filter | Regression |
| 9 | Filter reset | Filter sheet | Apply filters, then Reset All | All selections and filters cleared; base section constraint retained | Regression |
| 10 | Filter empty result | A narrow section | Apply impossible combination | Empty state; no stale grid | Boundary |
| 11 | Book metadata consistency | Book Detail | Open book; compare language/age/genre | Metadata matches title/language and filter | Regression |
| 12 | Bottom-nav state | Any tab | Switch tabs and return | Prior scroll/state or clean reload, no crash | Positive |
| 13 | Back navigation | Any detail/list | Press system Back and toolbar Back | Same destination; no dead end | Positive |
| 14 | ReadSmart metadata | ReadSmart list | Tap book → Read More | Book Detail metadata shown | Positive |
| 15 | ReadSmart player controls | Player | Play/pause, seek, skip | Controls respond; no crash | Positive |
| 16 | Snapshots loading | Snapshots tab | Open tab on slow network | Loading indicator, then list or retry | Boundary |
| 17 | Profile edit validation | Edit Profile | Empty/invalid email/phone; cancel | Inline validation; no save on invalid | Negative |
| 18 | Save/Download/Delete | Book Detail / Meri Pustake | Tap action | Confirmation where destructive; state updates | Positive/Regression |
| 19 | Share/Rate external intent | Book Detail / Drawer | Tap Share/Rate | Correct chooser/app; back returns to app | Positive |
| 20 | Accessibility labels | All screens | Screen reader / content-desc audit | Every interactive element has a meaningful label | Regression |
| 21 | Book Type filter content | Any sheet with Book Type | Open the Audio/Animation category | Audio and Animation options both listed | Positive |
| 22 | Section default preset matches profile | Any sheet with “Yes” defaults | Open sheet after a fresh sign-in | Preset = profile age + profile languages, nothing else | Regression |
| 23 | Kavitaye language list | Kavitaye → filter | Open Languages category | Only languages present in the Kavitaye catalog | Positive |
| 24 | Rhymes Corner language-only default | Rhymes Corner → filter | Open sheet | Languages preset only; age/genres not preset | Regression |

Scenarios 1–3, 16–20, 21–24 were not fully executed. 4–15 were partly or fully exercised.

---

## Issues found

### 1. HIGH — Filter state leaks across sections
- **Screen:** Book Filter / every book list.
- **Observed:** Opening a filter in a new section shows selected counts from a previous section (e.g., Age Group 1, Languages 2, Genres 2). The new section’s results are not necessarily filtered by those selections.
- **Repro:** Apply filters in one section → back to Home → open another section → tap Filter.
- **Expected:** Filters are scoped to the current list or explicitly reset when entering a new section.
- **Evidence:** `filter_sheet_01.png`.

### 2. HIGH — English filter returns non-English books
- **Screen:** ReadSmart list, Rhymes Corner.
- **Observed:** With English selected, ReadSmart returned a **Bilingual** book and a **Hindi** book; Rhymes Corner returned an **Urdu** book (`کتاب میلہ`).
- **Expected:** English filter returns only language = English.
- **Evidence:** observed in UI hierarchy during the filter test; `filter_sheet_01.png` shows the selected state. A dedicated leak screenshot was not captured.

### 3. MEDIUM — “Reset All” clears a section’s base filter
> **Superseded 2026-12-10** — see issue 14: Reset All now just closes the sheet and clears nothing.

- **Screen:** Books by Language → English list.
- **Observed:** Pressing Reset All inside the English list cleared the English constraint and showed Bengali/Hindi books while the toolbar still said “English”.
- **Expected:** Reset should clear only user-added filters, or clearly reset the section too.
- **Evidence:** observed during filter test; no dedicated screenshot.

### 4. MEDIUM — Apply does not refresh the grid immediately
- **Screen:** Books by Genre → Fiction.
- **Observed:** After Apply, the sheet closed but the old grid remained; the filtered grid appeared only after dismissing/re-entering.
- **Expected:** Grid refreshes immediately after Apply.
- **Evidence:** `fiction_filtered_01.png` (post-filter state).

### 5. MEDIUM — Book language metadata is inconsistent
- **Screen:** Book Detail / lists.
- **Observed:** Bengali/Kannada titles such as `ভাল বন্ধুসকল` and `Hasinaala Mitraru` reported `Language: English`.
- **Expected:** Language metadata should match the item’s actual language.
- **Evidence:** observed in Book Detail.

### 6. MEDIUM — Book cover content descriptions are placeholders
- **Screen:** All grids.
- **Observed:** Every cover has `content-desc="sample book name"` instead of the actual title.
- **Expected:** Use the actual book title (and author) as the content-desc.
- **Evidence:** `home_01.png`, `search_results_01.png`.

### 7. MEDIUM — ReadSmart player back button is mislabeled “Profile”
- **Screen:** ReadSmart video player.
- **Observed:** `ImageView id=.../back` has `content-desc="Profile"`.
- **Expected:** “Back” or “Navigate up”.
- **Evidence:** observed in player hierarchy.

### 8. LOW/MEDIUM — Book titles are truncated in grids
- **Screen:** Home, search results, lists.
- **Observed:** Titles are ellipsized, e.g. “The Tragedy of Haml…”, “अध्याय 34 (सांकेतिक भा…”. Full title is only visible after opening the book.
- **Expected:** Allow two lines or a tooltip/content-desc with the full title.
- **Evidence:** `home_01.png`, `search_results_01.png`.

### 9. LOW — Loading overlays block the UI
- **Screen:** Snapshots, navigation transitions.
- **Observed:** “Fetching Data…” and “Please wait…” overlays with no cancel/retry. Snapshots took >3 seconds.
- **Expected:** Skeleton or explicit retry; keep navigation responsive.
- **Evidence:** `snapshots_01.png`.

### 10. LOW — Inconsistent back-button labeling
- **Screen:** Search vs other screens.
- **Observed:** Search uses `content-desc="Back"`; detail screens use `content-desc="Navigate up"`; player uses `content-desc="Profile"`.
- **Expected:** Consistent “Back”/“Navigate up” semantics.
- **Evidence:** search and book-detail hierarchies.

### 11. LOW — Privacy exposure on Profile/Drawer
- **Screen:** Profile, navigation drawer.
- **Observed:** Email address and phone number are displayed in plain text.
- **Expected:** Mask sensitive fields or require explicit reveal.
- **Evidence:** `profile_01.png`, `drawer_01.png` (values redacted here).

### 12. LOW — Shared/fragile locators in filter and drawer
- **Screen:** Filter sheet, drawer.
- **Observed:** Repeated `id/optionContainer`, `id/cbOption`, `id/mainCard`, and `android:id/text1` for all drawer rows.
- **Expected:** Unique resource-ids/test tags per option and menu item.
- **Evidence:** observed in hierarchy.

### 13. HIGH — Filter-sheet presets are the same everywhere and are not the profile's values
- **Screen:** every filter sheet.
- **Observed:** Popular Books, Newly Added, Books by Language → English, Books by Genre → Fiction, Books by Age
  Group → 3 to 8 Years, Author, Publisher, Kavitaye, ReadSmart, Rhymes Corner, Exam Warriors and Global Search
  all open with the identical preset: Age 8–11, Languages Assamese + English, Genres Collaborative Literature +
  Fiction. The profile's selected languages are six (English, Assamese, Bodo, Dogri, Gujarati, Kannada).
- **Expected:** presets come from the profile (age + language(s)) and are absent in the sections the spec marks
  “No”; only two languages instead of six is also wrong.
- **Evidence:** `req_sheet_*.png`, `req_profile.png`.

### 14. HIGH — “Reset All” closes the sheet without clearing anything
- **Screen:** any filter sheet.
- **Observed:** tapping **Reset All** (id `btnCancel`) closes the sheet immediately. Reopening any section restores
  the same three presets; nothing is cleared.
- **Expected:** clear the selection (and/or reset the section), not dismiss.
- **Evidence:** observed; supersedes issue 3.

### 15. ~~MEDIUM — Exam Warriors section is visible at 8 to 11 Years~~ — closed by the updated spec
- The new spec §2 lists Exam Warriors as visible for **8–11 Years**, so the app matches. Evidence retained:
  `req_list_exam_warriors.png`, `req_exam_warriors_tabs.png`. (Old `requirement.md` said No for 8–11.)

### 16. MEDIUM — “Book Type (Audio + Animation)” filter is incomplete; Animation is missing everywhere
- **Screen:** Popular, Newly Added, Language, Genre, Age Group, Authors, Publisher, ReadSmart, Rhymes,
  Global Search filter sheets (spec §3).
- **Observed:** the fourth category is “Audio books” with a single `Audio Books` option; no Animation option
  exists on any screen. Exam Warriors instead offers an `ANIMATED BOOKS` tab.
- **Expected:** one Book Type category containing both Audio and Animation filters.
- **Evidence:** `req_sheet_readsmart.png`, `req_sheet_exam_warriors.png`, `req_sheet_global_search.png`, `req_sheet_popular.png`.

### 16b. MEDIUM — Rhymes Corner default is age+language+genres instead of “language”
- **Screen:** Rhymes Corner → View All → filter.
- **Observed:** the shared preset (Age 8–11, Assamese+English, 2 genres) is applied; only two of the profile's
  six languages are selected. The Age Group category is offered even though the spec fixes the age band.
- **Expected:** spec §1 gives Rhymes Corner a **language** default; spec §3 fixes its age to 3–8 and its genre to
  rhymes, so neither should be a user-selectable, pre-set filter (spec §3 also says no defaults — conflict, see §A).
- **Evidence:** `req_sheet_rhymes.png`.
- **Same pattern on ReadSmart:** the sheet offers Age Group and Genres although the spec fixes age at 3–11 and
  gives no Genres; evidence `req_sheet_readsmart.png`.

### 17. MEDIUM — Author/Publisher listing filter icon is labelled “audio”
- **Screen:** Author and Publisher book listings.
- **Observed:** the filter `ImageView` (`id/img_filter`) has `content-desc="audio"`.
- **Expected:** “Filter”.
- **Evidence:** `req_author_listing.png`.

### 18. LOW/MEDIUM — Global Search filter sheet is preselected, and search triggers at 2 characters
- **Screen:** search results.
- **Observed:** the sheet opens with Age 8–11 / Assamese + English / two genres; the placeholder says “at least 3
  characters” but a 2-character query returns results.
- **Expected:** nothing preselected; at least 3 characters to trigger a search.
- **Evidence:** `req_sheet_global_search.png`, `req_search_2chars.png`.

### 19. LOW — Books by Age Group sheet offers a Genres category
- **Screen:** Books by Age Group → any age group.
- **Observed:** categories are Languages, Genres, Audio books, and Genres carry the shared preset.
- **Expected:** spec §3 does list Genres for this listing, so the category is allowed; the spec §4 rule says only
  the language rule should apply to the data, and the preset must be “None”. Flagged for a product decision.
- **Evidence:** `req_sheet_age_3_8.png`.

---

## Areas not reached or blocked

| Area | Why |
|---|---|
| Edit Profile / account settings | Opened the Edit Profile screen read-only in the 2026-12-10 pass; no field was changed. |
| Wish a Book submission | Form creates a record; not submitted. Screen not opened. |
| Save Book / Download Now | Changes local library/download state; not exercised. |
| Delete (Meri Pustake) | Destructive; not exercised. |
| Share Book / Share App / Rate Us | External side effects; not exercised. |
| About / Partners / Categories / ReP in the News / Digital Resources | Drawer entries visible; not opened in this pass. |
| Full section matrix | Sampled one representative item per landing (English, Fiction, 3 to 8 Years, first author, first publisher) and read every category in each sheet; did not exhaust every Age/Language/Genre combination. |
| Age groups other than 8 to 11 Years | Not re-verified (would require editing the profile's age group/date of birth). Exam Warriors/ReadSmart/Rhymes/Kavitaye visibility per §2 is therefore only proven for 8 to 11 Years. |
| Authors / Publisher / Learn New Language deep filter checks | **Done 2026-12-10** — see *Requirement mapping* §A. |
| Login / OTP / CAPTCHA | App was already signed in; none encountered. |
| Offline/error/retry states | Network was available; no offline test performed. |

---

## Recommended locator improvements for developers

1. **Add unique accessibility labels**
   - `menu_button`: “Open navigation menu”
   - `settingsbutton`: “Settings”
   - `delete_book`: “Delete <book title>”
   - `chatIcon`: “Open chat assistant”
2. **Use real book titles for cover content descriptions**
   - Replace the global `sample book name` with `bookTitle` + author.
3. **Fix ReadSmart player back label**
   - Change `content-desc="Profile"` to `"Back"` / `"Navigate up"`.
4. **Give filter options stable IDs**
   - e.g. `filter_option_age_3_8`, `filter_option_language_english`, `filter_option_genre_fiction`.
   - Avoid list reordering after selection; if reordering is required, do not rely on position-based automation.
5. **Give drawer rows stable IDs**
   - Replace shared `android:id/text1` with `drawer_item_about`, `drawer_item_categories`, etc.
6. **Add stable IDs to shelf cards and View All links**
   - e.g. `section_popular_view_all`, `section_language_view_all`.
7. **Add a test tag to the filter summary chip**
   - Show active filters on the list screen so automation and users can verify applied state.
8. **Add an explicit empty-state node**
   - Search/filter no-results should expose a stable text/ID.
9. **Expose selected tab and selected filter state**
   - `selected=true` for the active bottom-nav tab already exists; mirror this for filter chips/categories.
10. **Consider masking email/phone**
    - Not a locator issue, but improves privacy of the profile/drawer.
11. **Fix the filter icon label on Author/Publisher listings**
    - `id/img_filter` there has `content-desc="audio"`; use “Filter”.
12. **Give the Exam Warriors tabs ids**
    - `EBOOKS` / `ANIMATED BOOKS` are plain TextViews under `id/tabLayout`; add `tab_ebooks` / `tab_animated`.
13. **Give the empty state an id**
    - `Books are not available!` / `Currently, book are not available. Try again later.` / `Refresh` should expose
      `id/empty_state` and `id/btn_refresh` so tests can assert a filtered empty result.
14. **Make the sheet’s selected state readable**
    - Options are only in the hierarchy for the expanded category, so tests must expand a category and match
      `id/cbOption` with `id/tvOption` by row position. A `checked` flag on `id/tvOption` would fix this.

---

## Observed vs inferred summary

| Statement | Type |
|---|---|
| Package is `national.digital.library`, version `NDL.3.5.7` (updated 2026-12-10) | Observed via ADB/package dump |
| Home, Search, Book Detail, Filter, tabs, drawer, category/list screens exist | Observed |
| English filter leaks Hindi/Bilingual/Urdu books | Observed |
| Filter selections persist across sections and app restarts | Observed |
| Reset All closes the sheet and clears nothing | Observed (2026-12-10) |
| Every filter sheet opens with the same preset (Age 8–11, Assamese+English, 2 genres) that does not match the profile's 6 languages | Observed (2026-12-10) |
| Learn New Language has no filter icon | Observed (2026-12-10) |
| Exam Warriors is shown to an 8–11 Years profile | Observed (2026-12-10) — matches the updated spec §2 |
| No Animation option in any filter sheet; “Audio books” is the only Book-Type option | Observed (2026-12-10) |
| Global search answers a 2-character query | Observed (2026-12-10) |
| Kavitaye sheet offers Age/Lang/Genres/Audio and 28 languages (spec: Language only + only section languages) | Observed (2026-12-10) |
| Exam Warriors sheet lists only the 13 languages present in that section | Observed (2026-12-10) |
| Rhymes Corner default preset is not language-only | Observed (2026-12-10) |
| Exam Warriors has EBOOKS/ANIMATED BOOKS tabs | Observed (2026-12-10) |
| Book metadata language mismatch | Observed |
| App purpose and likely production use | Inferred from UI/content |
| Exact server-side filter logic (age/language counts) | Inferred; not inspected |
| All possible screens | Inferred list; some drawer destinations were not opened |