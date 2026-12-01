# Product groundwork (Step 1)

Fill this in yourself. It's the "product thinking" part of your score (15%), and it shapes what
you build. Spend real time here; it's not a formality.

## 1. Competitor study

Research each one: visit the site, read the docs, try the free tier if there is one. For each,
answer the same questions so you can compare. The starter notes are hints to check, not facts
to copy. Verify them, since products change.

| Product | What it does | Who it's for | Price | What it does NOT do (PATCH's opening) |
|---|---|---|---|---|
| **Postman** | *Hint: API client, collections, monitors, mock servers* | | | |
| **Sentry** | *Hint: error and performance monitoring, AI root-cause features* | | | |
| **oasdiff** | *Hint: open-source OpenAPI diff / breaking-change detector* | | | |
| **Optic** | *Hint: OpenAPI diffing and API change review in CI* | | | |
| **Speakeasy / Bump.sh** | *Hint: SDK generation / API docs with changelogs* | | | |

**Your one-paragraph positioning** (how is PATCH different from all of the above?):

> _e.g. "Diff tools tell you THAT a spec changed. Monitoring tools tell you THAT production broke.
> PATCH connects the two to your code: it tells you WHICH lines break, WHY, and hands you the fix."_
> Rewrite this in your own words once you've done the research.

## 2. Target user

Write ONE sentence. Be specific: role, situation, pain.

> _Template: "A [role] at a [company type] who [situation] and currently loses [time/money]
> because [pain]."_

Then answer:
- What tools do they use today?
- What triggers them to look for something like PATCH (the "moment of pain")?
- What would make them trust an AI's suggested code change?

## 3. Wireframes

Sketch these 5 screens. Paper + phone photo is fine; Excalidraw (free, excalidraw.com) is nicer.
Save images in `docs/wireframes/` and link them here.

1. **Projects list:** all projects; "New project" button
2. **Spec browser:** endpoints list on the left, endpoint detail (params, schemas, auth) on the right
3. **Debug session:** paste error, then diagnosis card (root cause, confidence, affected files, diff)
4. **Change report:** breaking changes between spec v1 and v2, each with affected files
5. **Patch approval:** side-by-side diff, accept/reject per change, "Open PR" button

For each screen, write one line: *what question does the user have when they land here?*
