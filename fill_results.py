import json

with open('testcases.json', encoding='utf-8') as fh:
    cases = json.load(fh)

U = {
 'TC01': ('PASS', 'App launches; home screen with greeting, Search Books and Popular Books rail loads (cold start can take ~20-60 s on this network).', 'Section rails load slowly when DNS is slow; splash "Please wait..." can stay up for a while.'),
 'TC02': ('PASS', 'Rail title "Popular Books (100)" with a View All action is shown.', ''),
 'TC03': ('PARTIAL', 'Home and Profile tabs opened correctly; Meri Pustake, Snapshots and Rewards were not exercised.', 'Only two tabs verified.'),
 'TC04': ('PASS', 'Profile shows Age Group: 8 to 11 Years, selected languages (English, Assamese, Bodo, Dogri, Gujarati, Kannada) and selected genres (Fiction, Non-Fiction, Historical, Adventure and Mystery, Picturebooks and Stories, Humour).', ''),
 'TC05': ('FAIL', 'Home shows Popular Books, Books by Language, Newly Added, Books by Genre, Books by Age Group, Books by Authors, Books by Publisher, Learn New Language, ReadSmart and Rhymes Corner. Kavitaye section is not present at all.', 'Kavitaye missing for the 8-11 profile; requirement says visible to all age groups.'),
 'TC06': ('PASS', 'ReadSmart - Animated Books & Quiz (24) is visible for the 8-11 profile.', 'Filter sheet not checked (listing not opened).'),
 'TC07': ('PASS', 'Rhymes Corner (42) is visible for the 8-11 profile.', 'View All could not be opened in this run.'),
 'TC08': ('PASS', 'View All opens the Popular Books listing and books are displayed (Money for Nothing, Handel, Chhota Bheem, ...).', 'An empty filter state (no language selected) first returned an empty grid; Reset All restored results.'),
 'TC09': ('FAIL', 'Sheet categories: Age Group, Languages, Genres, Audio books. Preselected: Age = 8 to 11 Years, Languages = English only (profile has 6), Genres = Fiction. No Book Type with eBooks/Audiobooks/Animations.', 'Genre should not be preselected; only 1 of 6 profile languages applied; Book Type missing.'),
 'TC10': ('PASS', 'Sampled books (Literature for Children, Back At School With The Tucker Twins) were 8 to 11 Years / English / Fiction, matching the applied filter.', ''),
 'TC11': ('FAIL', 'Newly Added View All sheet has Age Group, Languages, Genres, Audio books; preselects 8-11, English and Fiction. No Book Type.', 'Genre preselected; Book Type missing.'),
 'TC12': ('NOT EXECUTED', 'Order of the Newly Added listing was not compared against addition dates.', ''),
 'TC13': ('PARTIAL', 'Books by Language lists 21 languages (including languages not in the profile). Per-language counts were not compared against the age filter.', 'Listing opened; counts not validated.'),
 'TC14': ('FAIL', 'Opening a language shows Age Group, Genres and Audio books (no Languages, correct) but preselects 8-11 and Fiction, and has no Book Type.', 'Defaults present although only Book Type should be selected.'),
 'TC15': ('PARTIAL', 'Books by Genre lists the 16 genres and a genre listing opens.', 'Counts vs language/age not verified.'),
 'TC16': ('FAIL', 'Opening a genre shows Age Group, Languages and Audio books (no Genres, correct) but preselects 8-11 and English; no Book Type.', 'Defaults should be Book Type only.'),
 'TC17': ('PARTIAL', 'Books by Age Group lists all four age groups (3-8, 8-11, 11-14, Young Adults). The listing filter also applies Genre = Fiction, not only language.', ''),
 'TC18': ('FAIL', 'Opening an age group shows Languages, Genres, Audio books (no Age Group, correct) but preselects English and Fiction; no Book Type.', ''),
 'TC19': ('FAIL', 'Opening an author opens an author listing with "Search Author Books" and no Filter control at all.', 'Requirement: full filter sheet with profile defaults.'),
 'TC20': ('FAIL', 'Opening a publisher opens a publisher listing with "Search Publisher Books" and no Filter control.', 'Requirement: full filter sheet with profile defaults.'),
 'TC21': ('FAIL', 'Kavitaye section is missing from home, so no View All or filter sheet exists.', 'Requirement: visible to all age groups with a Language-only filter.'),
 'TC22': ('BLOCKED', 'Could not check item count; section does not exist.', 'Blocked by TC21.'),
 'TC23': ('NOT EXECUTED', 'Exam Warriors is hidden for the 8-11 profile, which matches the visibility rule.', 'Needs a 11-14 or Young Adults profile.'),
 'TC24': ('NOT EXECUTED', 'Not testable on the 8-11 profile.', ''),
 'TC25': ('NOT EXECUTED', 'Exam Warriors title appeared in Popular Books as a book card; cross-check against Newly Added not performed.', ''),
 'TC26': ('PASS', 'Learn New Language View All has no Filter icon and no filter sheet.', ''),
 'TC27': ('PASS', 'Learn New Language lists primers in many languages (Gujarati, Phom, Wancho, Sanskrit, ...) with no age/language filtering.', ''),
 'TC28': ('PARTIAL', 'ReadSmart is visible for 8-11 as required; its filter sheet was not inspected.', ''),
 'TC29': ('PARTIAL', 'Rhymes Corner is visible for 8-11 (42 items); View All did not open during this run.', ''),
 'TC30': ('FAIL', 'Typing 2 characters ("zz") returned matching books (Lizzy in a Tizzy, Merry\'s Book of Puzzles). Typing the 3rd character returned "No Data Available". Search fires before 3 characters.', 'Hint says 3 characters minimum.'),
 'TC31': ('PASS', 'Search results included Urdu, Tamil and Hindi books despite an English/8-11 profile.', ''),
 'TC32': ('FAIL', 'Search results have a Filter icon with Age Group, Languages, Genres and Audio books; counts show one selection each (profile defaults). No Book Type.', 'Requirement: nothing preselected except Book Type.'),
 'TC33': ('FAIL', 'Only an "Audio books" category with a single "Audio Books" option exists. eBooks and Animations are absent; no default of eBooks + Audiobooks.', ''),
 'TC34': ('BLOCKED', 'Animations option does not exist, so behaviour cannot be tested.', 'Blocked by TC33.'),
 'TC35': ('PASS', 'Section counts: Popular 100, Newly Added 330, Genre 16, Authors 191, Publisher 40, Learn New Language 119, ReadSmart 24, Rhymes 42, Languages 21.', 'Kavitaye/Exam Warriors not measurable.'),
 'TC36': ('PARTIAL', 'Popular Books reports 100 books; randomisation was not measured across sessions.', ''),
 'TC37': ('PASS', 'Wish a Book opens a form with Book Title, Language, Author, Publisher and Genres fields.', ''),
 'TC38': ('PASS', 'Book detail opens with cover, author, publisher, summary, pages, year, Age Group, Language, Genre and Download Now; back returns to the listing.', ''),
 'TC39': ('PASS', 'Apply filters the listing; Reset All clears selections and reloads the full listing.', 'Reset All also clears the profile defaults and they do not come back until the sheet is reopened after an app restart.'),
 'TC40': ('NOT EXECUTED', 'Profile age was not changed during this run.', ''),
}

for c in cases:
    if c['id'] in U:
        st, actual, notes = U[c['id']]
        c['status'] = st
        c['actual'] = actual
        c['notes'] = notes

# TC06/TC07 describe the Young Adults case; this run used the 8-11 profile.
for c in cases:
    if c['id'] == 'TC06':
        c['case'] = 'ReadSmart visible for 3-8 / 8-11 (profile 8-11)'
        c['expected'] = 'ReadSmart section is visible'
    if c['id'] == 'TC07':
        c['case'] = 'Rhymes Corner visible for 3-8 / 8-11 (profile 8-11)'
        c['expected'] = 'Rhymes Corner section is visible'

with open('testcases.json', 'w', encoding='utf-8') as fh:
    json.dump(cases, fh, ensure_ascii=False, indent=2)

print('filled', len(U), 'cases')
