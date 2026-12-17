# Sectioned Demo Form

- **Element ID:** `sectioned-demo-form`
- **Type:** form
- **Live:** https://prism.shinzuu-dev.workers.dev/components/sectioned-demo-form
- **Record (JSON for LLMs):** https://prism.shinzuu-dev.workers.dev/elements/sectioned-demo-form.json

A demo request form in two numbered fieldsets with a progress bar for the three required answers; each group's number turns into a tick, announced as "(done)", once its part is valid.

## Final prompt

```
Build a "Book a demo" form in clear sections, as a React component with TypeScript and Tailwind, using the gallery's tokens only.

Fields: name, work email, company (optional), market, and an optional free-text details box. Market is a select with exactly one catch-all at the end (for example North America, Europe, Asia Pacific, Other), never two options that mean the same thing such as "Somewhere else" and "Elsewhere in the region". Its first option is a disabled "Choose one".

Group the form as "1 About you" (name, email) and "2 Your company" (company, market), then the optional "Add details" last. Each group is a real fieldset with a legend, so a screen reader announces the group when focus enters it.

A title row carries a progress bar for the three required answers (name, a valid email, a market). A group's number turns into a tick when its required answers are valid, and screen readers hear "(done)" in the legend; the tick itself is aria-hidden. Each completed field's label gets a small tick. "Add details" is a native details element and opens with a short rise.

Validate on submit only. On an invalid submit, show one plain sentence under each wrong field, link it with aria-describedby, set aria-invalid, and move focus to the first wrong field. On a valid submit, announce a short status line in a polite live region and hand the answers to an onSubmit callback. Never open a mail app or navigate from the component.

The two groups sit side by side when the form has room and stack in one column on a phone; the whole form must still fit one phone screen at 390x844 and 360x800.

Motion: the bar fill and the tick swap only, transform and opacity, under 300 ms, and none of it under prefers-reduced-motion. No literal colours: var(--bg), var(--raised), var(--text), var(--text-dim), var(--border), var(--accent), var(--accent-fg).
```

## What failed first

### Attempt 1

> Fix the market list in the Book a demo form, it has two options for somewhere else.

Merged the two catch-alls but left the form as one flat column of six controls. The list was right and the form still read as a wall of boxes: nothing told the visitor how much was required or how far along they were, and the optional fields looked as mandatory as the rest.

### Attempt 2

> Put the form in sections with headings and show progress.

Used a div with an h3 per section and a coloured tick that only changed colour. Screen readers heard neither the grouping nor the completion: a heading inside a form is not announced when focus enters a field, and a colour change says nothing to someone who cannot see it. It also added a third heading row that pushed the submit button below the fold on a 360 px phone.

## Why this one is worth keeping

The useful constraint is that the grouping has to be real markup. A fieldset with a legend is announced when focus enters any field inside it, so the section number and its done state reach a screen reader for free; a styled heading looks identical and reaches nobody. The second is the one-catch-all rule: two options that both mean 'somewhere else' split the same answer into two buckets and make the visitor stop to decide which one they are.
