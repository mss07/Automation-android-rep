# **Product Specification: App Filtering & Section Visibility Rules**

Functional specifications for catalog section visibility, profile default filters, listing filter fields, and data rules across age groups and categories.

# **1\. Default Filters**

"Default filters" are the user's explicit profile choices (age group & language(s)). When a section has defaults enabled, tapping View All opens the filter sheet with those profile values pre-selected, and the content is pre-filtered accordingly.

| Section | Default Filter Applied |
| :---- | :---- |
| Popular Books | Yes |
| Newly Added Books | Yes |
| Exam Warriors | Yes |
| Books by Authors (book listing of an author) | Yes (Decision) |
| Books by Publisher (book listing of a publisher) | Yes (Decision) |
| Books by Language (book listing of a language) | No |
| Books by Genre (book listing of a genre) | No |
| Books by Age Group (book listing of an age group) | No |
| Kavitaye | No |
| Learn New Language | No filter sheet at all |
| ReadSmart | No |
| Rhymes Corner | language |
| Global Search | No |

**Decision Note:** The user confirmed that Publisher and Author book listings must retain the full filter sheet **with** profile defaults pre-selected, matching existing application behavior.

# **2\. Section Visibility by Age Group**

Controls which catalog sections are visible on the home dashboard based on the active user profile's age tier.

| Section | 3–8 Years | 8–11 Years | 11–14 Years | Young Adults |
| :---- | :---- | :---- | :---- | :---- |
| Popular Books | Yes | Yes | Yes | Yes |
| Books by Language | Yes | Yes | Yes | Yes |
| Newly Added Books | Yes | Yes | Yes | Yes |
| Books by Genre | Yes | Yes | Yes | Yes |
| Books by Age Group | Yes | Yes | Yes | Yes |
| Books by Authors | Yes | Yes | Yes | Yes |
| Books by Publisher | Yes | Yes | Yes | Yes |
| Learn New Language | Yes | Yes | Yes | Yes |
| Kavitaye | Yes | Yes | Yes | Yes |
| Exam Warriors | No | yes | Yes | Yes |
| ReadSmart | Yes | Yes | No | No |
| Rhymes Corner | Yes | Yes | No | No |

**Decision Notes:**

* **Kavitaye:** Visible to **all** age groups (aligns with current app behavior), overriding legacy rules that limited it to 3–8 / 8–11.  
* **Global Search:** Accessible to all users regardless of age group tier.

# **3\. Filter Sheet Fields per Listing**

Defines which filter fields appear inside the filter sheet when viewing full listings.

*Legend: Y \= Category present, – \= Category absent, Defaults \= Profile values pre-selected.*

| Listing Opened From | Age Group | Languages | Genres | Book Type (Audio \+ Animation Filters) | Defaults |
| :---- | :---- | :---- | :---- | :---- | :---- |
| Popular Books → View All | Y | Y | Y | Y | Profile age \+ language |
| Newly Added Books → View All | Y | Y | Y | Y | Profile age \+ language |
| Books by Language → Open a language | Y | \- | Y | Y | None |
| Books by Genre → Open a genre | Y | Y | \- | Y | None |
| Books by Age Group → Open an age group | \- | Y | Y | Y | None |
| Books by Authors → Open an author | Y | Y | Y | Y | Profile age \+ language |
| Books by Publisher → Open a publisher | Y | Y | Y | Y | Profile age \+ language |
| Kavitaye → View All | \- | Y | Kavitayein only (fixed) | \- | None |
| Exam Warriors → View All | 8+ age groups(fixed) | Y | Self help only(fixed) | \- | Profile language |
| Learn New Language → View All | \- | \- | \- | \- | None |
| ReadSmart → View All | 3-11 age group(fixed) | Y | \- | Y | None |
| Rhymes Corner → View All | 3-8 fixed | Y | rhymes | Y | language |
| Global Search Results | Y | Y | Y | Y | None |

## **Field Logic Rules**

* **Books by Language:** Hide Languages filter; retain all other options.  
* **Books by Genre:** hide Genres filter.  
* **Books by Age Group:** hide Age Group filter.  
* **Kavitaye:** The sheet shows **Languages** and a **Genres** category with the single fixed option **Kavitayein** (no other genre is offered). **Age Group** and **Book Type** are absent. The Languages dropdown lists **only languages present within the Kavitaye catalog**, not all application languages. Filtering logic is based on the **selected language filter only** (no age or genre filtering); defaults = None.
* **Exam Warriors:** The sheet shows **Languages** (scoped to section content, **profile language** preselected), **Age Group** as a fixed section-range facet, and **Genres** with the single fixed option **Self help**; **Book Type (Audio + Animation) is absent**. Filtering applies only the 8+ age condition and selected language; genre filtering is not applied (§4).
* **ReadSmart:** The sheet shows **Age Group** as a fixed section-range facet, **Languages** and **Book Type**; **Genres** is absent; defaults = None. Filtering follows §4 (no internal age filtering; selected language filter only).
* **Rhymes Corner:** The sheet shows **Age Group** as a fixed section-range facet, **Languages** with the **language-only default** (profile language(s) preselected), **Genres** with the single fixed option **rhymes**, and **Book Type**; defaults = language. Filtering follows §4 (no internal age filtering; selected language filter only).
* **Fixed age-group facets:** A fixed age range in the Age Group column means the **Age Group category is present** in the sheet but offers **only the profile age tiers allowed by that section**: Exam Warriors → 8 to 11 Years, 11 to 14 Years, Young Adults; ReadSmart → 3 to 8 Years, 8 to 11 Years; Rhymes Corner → 3 to 8 Years only. These facets do not change the §4 data rules.
* **Global Search:** Expose all standard filters plus Book Type with **no pre-selected defaults**.

# **4\. Data Rules per Section**

Underlying filtering queries applied to catalog queries unless overridden by user interactions.

| Section | Data Rule |
| :---- | :---- |
| Popular Books | Filter by user language \+ age group. Curated pool of 100 books, randomized and refreshed monthly. |
| Newly Added Books | Filter by user language \+ age group. Strictly chronological order by date added; no randomization. upto 90 days |
| Books by Language | List every supported language (including non-selected ones). Apply only age-group filter to language counts. Opening a language loads items matching user’s age group. |
| Books by Genre | Genre tile item counts and list results must both respect user language \+ age group. |
| Books by Age Group | Display all age groups. Apply only user’s language filter; disable age-based filtering. |
| Books by Authors | Content under an author is filtered by user language \+ age group. |
| Books by Publisher | Content under a publisher is filtered by user language \+ age group. |
| Kavitaye | **No age-group filtering. Apply only selected language filter. Minimum 10 items.** |
| Exam Warriors | Apply only 8+ age condition (8–11 / 11–14 / Young Adults) and selected language. Genre filtering must not be applied. Book genre defaulted to Self-Help. |
| Learn New Language | **No age or language filtering applied.** |
| ReadSmart | Visible only to 3–8 / 8–11 tiers. No internal age filtering; apply selected language filter only. |
| Rhymes Corner | Visible only to 3–8 / 8–11 tiers. No internal age filtering; apply selected language filter only. |
| Global Search | Search full catalog across all languages and age tiers. Requires minimum 3 characters to execute query. |
| Catalog Threshold | All sections must render at least 10 items wherever catalog density permits. |

