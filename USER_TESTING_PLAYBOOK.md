# Swasth Sakhi: Family & Friends User Testing Playbook

A simple, zero-cost framework to test whether **Swasth Sakhi** is easy to use and genuinely meaningful for women and families in India.

---

## 1. Ready-to-Send WhatsApp Invite Message

Copy and send this to 6 to 10 friends or family members (mix of parents 45+, women 20 to 40, and caregivers):

> Hi! I am testing a free, private women’s health screening planner called **Swasth Sakhi** (everything stays on your own phone, no login needed):
> https://siddharajj.github.io/swasthsakhi/
>
> Could you spare **5 minutes** and try 3 quick tasks on your phone?
> 1. **First impression (20 sec):** Read the first screen and see if it is clear what this does.
> 2. **Build a plan (2 min):** Tap **Start Health Profile** (or **Try Live Demo**) and notice if any step feels confusing or overwhelming.
> 3. **Language & real value (2 min):** Try switching to Hindi (or another language) or opening one test card / scanning a report.
>
> When you finish (or if you get stuck), tap **💬 Feedback** at the top of the screen. It takes 20 seconds and asks whether this feels genuinely useful for your family.

---

## 2. Optional 2-Minute Google Form + Google Sheet Connection

By default, the **💬 Feedback** drawer saves locally and lets testers copy or share via WhatsApp with zero setup. To collect every response straight into your own **Google Sheet** silently:

1. Create a new Google Form at [forms.google.com](https://forms.google.com) and link it to a Google Sheet (**Responses → Link to Sheets**).
2. Add **5 Short Answer** fields:
   - `Meaningfulness`
   - `Action Intent`
   - `Task / Area`
   - `Notes / Confusion`
   - `Context Metadata`
3. Click the three-dots menu (**⋮ → Get pre-filled link**), type dummy text in each box (`1`, `2`, `3`, `4`, `5`), click **Get link**, and copy the URL.
   - Replace `/viewform?...` with `/formResponse` for `googleFormActionUrl`.
   - Copy the `entry.123456789` IDs into `FEEDBACK_CONFIG` inside `js/feedback.js`.

---

## 3. How to Analyse & Prioritise Feedback

### Step A: Check Meaningfulness First (Product-Market Fit Signal)
Look at Question 1 (*"How meaningful or useful is Swasth Sakhi?"*):
- **Target benchmark:** **40%+** choosing *"Very meaningful, I would actually use this"* + *"Yes, makes me likely to check or book a test"*.
- If testers say *"Interesting, but wouldn't use"*, read their Task 1 and Task 2 notes to see whether the gap is **trust**, **relevance**, or **too many steps**.

### Step B: Sort Every Note Into 3 Priority Buckets

| Priority | What Goes Here | Action |
|---|---|---|
| **P0 (Fix Immediately)** | Broken flow, mobile clipping, confusing medical/privacy wording, language glitch | Fix before inviting more testers |
| **P1 (Quick Wins)** | Unclear button labels, missing common tests/medicines, wording tweaks (`<30 min`) | Batch into next weekly update |
| **P2 (Backlog)** | Larger feature requests mentioned by only 1 person | Log and revisit after 15+ responses |
