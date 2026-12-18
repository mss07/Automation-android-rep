## 1. Default filters

"Default filters" are the choices already present in the user's **Profile** (age group, language(s), genres).
When a section has defaults, opening its **View All** shows the matching filter sheet with those profile
values already selected, and the data is pre-filtered to them.

| Section | Default filter applied |
|---|---|
| Popular Books | Yes |
| Newly Added Books | Yes |
| Exam Warriors | Yes |
| Books by Authors (book listing of an author) | Yes **Decision** |
| Books by Publisher (book listing of a publisher) | Yes **Decision** |
| Books by Language (book listing of a language) | No |
| Books by Genre (book listing of a genre) | No |
| Books by Age Group (book listing of an age group) | No |
| Kavitaye | No |
| Learn New Language | No filter sheet at all |
| ReadSmart | No |
| Rhymes Corner | No |
| Global Search | No |

**Decision:** the user confirmed that Publisher and Author book listings keep the full filter sheet **with**
the profile defaults applied, exactly as the app currently behaves.

---

## 2. Section visibility by age group

| Section | 3–8 Years | 8–11 Years | 11–14 Years | Young Adults |
|---|---|---|---|---|
| Popular Books | Yes | Yes | Yes | Yes |
| Books by Language | Yes | Yes | Yes | Yes |
| Newly Added Books | Yes | Yes | Yes | Yes |
| Books by Genre | Yes | Yes | Yes | Yes |
| Books by Age Group | Yes | Yes | Yes | Yes |
| Books by Authors | Yes | Yes | Yes | Yes |
| Books by Publisher | Yes | Yes | Yes | Yes |
| Learn New Language | Yes | Yes | Yes | Yes |
| Kavitaye | Yes | Yes | Yes | Yes |
| Exam Warriors | No | No | Yes | Yes |
| ReadSmart | Yes | Yes | No | No |
| Rhymes Corner | Yes | Yes | No | No |

**Decision:** Kavitaye is visible to **all** age groups (current app behaviour), overriding the older Excel
rule that limited it to 3–8 / 8–11.

Global Search is reachable for every user regardless of age group.

---

## 3. Filter sheet fields per listing

Legend: Y = category present, – = category absent. "Defaults" = profile values preselected.

| Listing opened from | Age Group | Languages | Genres | Audio books | Animation | Defaults |
|---|---|---|---|---|---|---|
| Popular Books → View All | Y | Y | Y | Y | – | Profile age + language |
| Newly Added Books → View All | Y | Y | Y | Y | – | Profile age + language |
| Books by Language → open a language | Y | – | Y | Y | – | None |
| Books by Genre → open a genre | Y | Y | – | Y | – | None |
| Books by Age Group → open an age group | – | Y | Y | Y | – | None |
| Books by Authors → open an author | Y | Y | Y | Y | – | Profile age + language |
| Books by Publisher → open a publisher | Y | Y | Y | Y | – | Profile age + language |
| Kavitaye → View All | – | Y | – | – | – | None |
| Exam Warriors → View All | – | Y | – | – | Y | Profile language |
| Learn New Language → View All | – | – | – | – | – | No filter sheet |
| ReadSmart → View All | Y | Y | – | Y | Y | None |
| Rhymes Corner → View All | Y | Y | – | Y | – | None |
| Global Search results | Y | Y | Y | Y | Y | None |

Rules behind the table:

- **Books by Language:** the language is fixed by the tile, so no Languages filter; all other filters remain.
- **Books by Genre:** the genre is fixed, so no Genres filter.
- **Books by Age Group:** the age group is fixed, so no Age Group filter.
- **Kavitaye:** **Language only**, and the sheet must list **only the languages present in the Kavitaye
  section**, not all app languages.
- **Exam Warriors:** **Language only** (same behaviour as Kavitaye — only languages present in the section,
  profile language preselected) plus the Animation filter. Age is fixed by section visibility.
- **ReadSmart / Rhymes Corner:** "all filters except Genres" for Rhymes; ReadSmart is the same list plus Animation.
- **Learn New Language:** must expose **no filter control at all**.
- **Global Search:** all four standard filters plus Animation, with **nothing preselected**.
- **Animation:** required to appear in the sheet **now** for ReadSmart, Exam Warriors and Global Search
  (see Known gaps — currently absent).

---

## 4. Data rules per section

Filtering uses the user's **selected language(s)** and **age group** unless stated otherwise.

| Section | Data rule |
|---|---|
| Popular Books | Filter by user language + age group. Pool of 100 books, randomised and refreshed monthly. |
| Newly Added Books | Filter by user language + age group. Strictly chronological by addition date; no randomisation. |
| Books by Language | List **every** language, including ones the user did not select. Apply **only** the age-group filter to the language counts. Opening a language shows that language's books at the user's age group. |
| Books by Genre | Genre tile counts and the books inside a genre must both respect the user's language + age group. |
| Books by Age Group | List all age groups. Apply **only** the user's language filter; no age-based filtering. |
| Books by Authors | Books under an author are filtered by the user's language + age group. |
| Books by Publisher | Books under a publisher are filtered by the user's language + age group. |
| Kavitaye | **No** age-group filtering. Apply **only** the selected language filter. At least 10 items. |
| Exam Warriors | Apply **only** the 8+ (8-11 /11–14 / Young Adults) age condition and the selected language. The genre filter must **not** be applied. Genre of the book is Self-Help. |
| Learn New Language | **No** age or language filtering. |
| ReadSmart | Visible only to 3–8 / 8–11. **No** age filtering inside; only the selected language filter. |
| Rhymes Corner | Visible only to 3–8 / 8–11. **No** age filtering inside; only the selected language filter. |
| Global Search | Search all books regardless of the user's language and age filters. At least 3 characters required to trigger search. |
| Every section | Show at least 10 books where the catalogue has them. |

Other catalogue rules carried from the test cases:

- An Exam Warriors book must **not** appear in Newly Added Books.
- Exam Warriors books belong to genre **Self-Help**.

---

## 5. Known gaps in the current app (against this requirement)

Verified on the profile above, 2026-12-04:


2. **Kavitaye filter sheet is wrong.** It currently shows Age Group, Languages, Genres and Audio books with the
   profile age + language preselected. It must show **Language only**, with **no defaults** and only the
   languages present in the Kavitaye section.
3. **Animation filter missing** in ReadSmart, Exam Warriors and Global Search sheets.
4. **Learn New Language has a filter.** It currently shows a filter icon whose sheet has Age Group + Languages
   selected. It must have **no filter control**.


Correctly working today (matches this document): Popular Books and Newly Added Books default to profile
age + language; Books by Language / Genre / Age Group exclude the fixed category; Authors and Publisher book
listings apply profile defaults; Global Search returns all languages (Tamil, Hindi, etc.) regardless of profile.

---

## 6. Not developed yet


- **Animation** filter for ReadSmart, Exam Warriors and Global Search — to be added to the sheet now.
