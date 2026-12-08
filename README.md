# Green Impact

Arabic (RTL) static site for the Community Service and Environmental Development Sector,
Faculty of Computers and Informatics, Suez Canal University.
Plain HTML, CSS and JavaScript. No build step, no backend.

Open `index.html` in a browser to preview it.

## Publish on GitHub Pages
1. Create a public repository, for example `green-impact`.
2. Upload the **contents** of this folder, so `index.html` is at the repository root.
3. Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.

## Files you edit
| File | Holds |
| --- | --- |
| `assets/data.js` | Indicators, requirements, document links, form links |
| `assets/records.js` | Activity logs and approved figures; tables and rates are calculated from it |

## Publish a document
1. Contributors upload through the Google Form; files land in Drive.
2. Review it: no national IDs, phone numbers, individual complaints, raw survey responses or
   attendance lists. Check consent for photos. Deleted files stay in the repository history.
3. **Public requirement:** copy it to `files/iNN/` with a lowercase English name
   (for example `i06-r1-plan-2026.pdf`, under 10 MB) and add `{ title, year, path }`.
4. **Restricted requirement (1.4, 1.5, 2.2, 3.1):** do NOT upload it to GitHub. Keep it in Drive,
   set sharing to "Restricted" for named people, and add `{ title, year, url }`.
5. Run `node check.js`, then commit. Include `index.html` if it changed: the check updates the
   `?v=` tags that stop browsers from showing old cached files.

To mark outdated evidence, add `needsUpdate: true` to the requirement.
To restrict another requirement, add `restricted: true` to it.

## Add records and figures
Copy the example line in `assets/records.js` into the list, edit it, run `node check.js`,
then commit it together with `index.html`.
Everything in this file is public: totals only, no personal data.

How the figures are calculated:
- Complaint resolution = resolved within the set time / received.
- Complaint ratio = received / transactions.
- Student participation = participating students / all students.
- Staff participation = trained staff / all staff; average hours = staff hours / trained staff.
- Consumption reduction = compared with the same semester of the previous year.
- Clean energy = clean kWh / total electricity kWh (total includes clean).

## Google Forms
- Evidence form: requirement ID, title, academic year, submitter, file.
- Complaint form: service, complaint text, contact, date. Keep responses private; record the
  closing date there and copy only yearly counts into `records.js`.

## Before launch
- [ ] Review content, then set `draft: false` in `assets/data.js`.
- [ ] Set `submitUrl` and `complaintUrl`.
- [ ] Add logo files to `assets/logos/` and list them in `logos`.
