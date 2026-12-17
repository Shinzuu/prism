# Onboarding Step Walk

- **Element ID:** `onboarding-step-walk`
- **Type:** section
- **Live:** https://prism.shinzuu-dev.workers.dev/components/onboarding-step-walk
- **Record (JSON for LLMs):** https://prism.shinzuu-dev.workers.dev/elements/onboarding-step-walk.json

Six onboarding steps that walk themselves in a loop: a dot travels a lane map on wide containers, a bar counts n / 6 on narrow ones, and hover or focus holds any step. Nothing runs off screen or under reduced motion.

## Final prompt

```
Build an onboarding section that walks its steps in a loop, as a React component with TypeScript and Tailwind, using the gallery's tokens only.

Content: a heading, one line, and six steps. Each step has a title, one line, and an owner from three lanes (You, Together, Us). On a wide container, draw a lane map above the cards: one track per lane, one numbered node per step on its owner's track, one line through the nodes in order. The map is aria-hidden; every card names its owner in text, and screen readers hear "Step n of 6" first.

The walk: once the section is in view, wait for the arrival, then move to the next step every 1.9 s, with a 2.6 s hold on the last step before it loops.

Wide container: a dot travels the line node to node (600 ms, ease-in-out), a bright copy of the line fills up to the dot, and the current node sends out a pulse ring.

Narrow container (tablet and phone): the map gives way to a progress bar that fills and counts "n / 6". The cards sit on a horizontal rail and the current card slides into view by scrolling the rail only, never the page. The rail stops following the walk for good once the visitor touches it (pointer, wheel, touch or key).

Every size: the current card lifts 8 px and lights up (350 ms), its owner pill, title and line rise in a 50 ms stagger, and earlier steps keep a "done" mark. Mouse hover or keyboard focus on a card shows that step and holds there; leaving carries on from it. Touch does not hold, since a tap would otherwise freeze the walk.

Transform and opacity only, so nothing triggers layout per frame; the one exception is the line fill, which is a clip-path on one small SVG. No backdrop blur and no glow on anything that moves. Run only while at least a third of the section is in view and the tab is visible; stop the timer otherwise. Under prefers-reduced-motion nothing runs: no timer, no highlight, no bar, and every step is shown in a wrapped grid. Take sizes from the container, not the viewport, so the same component works in a sidebar and full width. No literal colours.
```

## What failed first

### Attempt 1

> Add transitions to the onboarding section, it's too simple, no animation, no movement.

Added an arrival animation that played once as the section scrolled in and then stopped. It moved, and two seconds later it read as static again, which was the complaint. Movement that ends before the visitor has read the first card does not explain a sequence.

### Attempt 2

> Walk the steps in a loop with a dot moving along the path, and light up the current card.

Kept the frosted-glass cards and put a glow on the line. A blurred card that moves or relights has to re-blur what is behind it on every frame, and the glow repainted the whole line each step: the walk ran at about 40 fps on desktop. Dropping the backdrop blur and the glow, and limiting the motion to transform and opacity, brought it to 58-60 fps with no layout shift.

## Why this one is worth keeping

Most of the prompt is about when NOT to animate. A looping walk is only acceptable if it stops off screen, in a background tab, under reduced motion, while the visitor is hovering or focusing a step, and on the phone rail the moment the visitor scrolls it themselves. The performance lesson is the second attempt: the expensive part was never the dot, it was the decoration around it, and the frame rate came back by removing blur and glow rather than by optimising the animation.
