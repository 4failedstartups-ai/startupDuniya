# StartupDuniya control panel (Google Sheet)

Add these 3 tabs to your **public main sheet** (the one in `sheetId`). Tab names are exact and case-sensitive.
Row 1 of each tab is the column headings. Leave a value blank and the site keeps its built-in default.
Changes show on the site within about 5 minutes (visitors' browsers keep a short copy).

## Tab 1: `Settings`  (columns: key | value | note)
One setting per row. Type the key exactly as written. `note` is only for you.

| key | what it changes |
|---|---|
| name | Site name (browser tab title) |
| logo_text | Name shown next to the logo in the header, footer and hero. Ends in "Duniya" = Duniya shown in colour |
| tagline | Tagline |
| description | Short description shown in the footer |
| copyright_name | Name after the © in the footer |
| hide_empty_contacts | yes / no. Hide footer contact lines that are blank |
| colour.accent | Highlight colour, e.g. #ff6b1a (the orange buttons in the hero are fixed) |
| contact.email, contact.phone, contact.whatsapp, contact.address | Footer "Get in touch". WhatsApp = digits with country code |
| social.linkedin, social.twitter, social.instagram, social.facebook, social.youtube, social.discord, social.blog | Footer social links (full https:// address). Blank = icon hidden or dimmed |

**Home hero (dark opening screen)**

| key | what it changes |
|---|---|
| hero.kicker | Small line above the big name |
| hero.line1, hero.line2, hero.line3 | The three lines that change as you scroll |
| hero.btn1, hero.btn1_link | First button text and where it goes |
| hero.btn2, hero.btn2_link | Second button text and where it goes |

**Home page text**

| key | what it changes |
|---|---|
| home.h1, home.lead | Big headline and paragraph under the hero |
| home.audience_title, home.audience_sub | "Built for everyone" heading and sentence |
| home.dirs_title, home.dirs_sub | "Six directories" heading and sentence |
| home.featured_title, home.featured_sub | Featured startups heading and sentence |
| home.blog_title, home.blog_sub | Blog heading and sentence |
| home.portfolio_title, home.portfolio_sub | Portfolio heading and sentence |
| home.newsletter_title, home.newsletter_sub | Newsletter box heading and sentence |
| home.cta_note, home.cta_word | Closing band: small sentence and the big word |

**About page:** about.title, about.lead, about.mission_title, about.mission_text

**Show or hide home sections** (value `no` hides, `yes` or blank shows):
show.space (dark hero), show.audiences, show.directories, show.featured, show.blog, show.portfolio, show.newsletter

## Tab 2: `Nav`  (columns: label | link | order | visible | highlight)
The top menu, left to right by `order` (1, 2, 3...).
- `link`: a page like `solutions.html`, a full `https://...` address (opens in a new tab), or the word `directories` for the Directories dropdown.
- `visible`: type `no` to hide a row. Blank = shown.
- `highlight`: `yes` makes it the orange button (use for Community).
Starter rows: Directories (directories) 1 · Solutions (solutions.html) 2 · Community (community.html, highlight yes) 3 · Blog (blog.html) 4 · About (about.html) 5 · Contact us (contact.html) 6

## Tab 3: `Footer`  (columns: column | label | link | order | visible)
Each row is one footer link. Rows with the same `column` go in the same column; columns appear in the order of their lowest `order`.
If this tab is missing or empty the built-in footer is used.
Starter rows: Company: About, Team (about.html#team-section), FAQ, Add your startup, Contact · Directories: the six directory pages (directory.html?type=startups, angels, vcs, incubators, govt, banks) · Resources: Community, Blog, Solutions, Terms (legal.html#terms), Privacy (legal.html#privacy)
The "Get in touch" column always comes from the contact.* settings.

## Not yet controlled from the sheet
Text on the Solutions, Legal, FAQ-intro, Contact, Add-startup, Blog and Directory pages (next update).
