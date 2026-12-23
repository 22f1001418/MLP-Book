---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Cover and contents (index.html)

Scope: the landing page only. Week pages, `assets/book.css` tokens and the shared header stay as they are.
Mode: Read (a contents page), with a bolder cover treatment the user approved ("Bolder cover, same family").
Audience and job: MLP students revising; find a week or a section in one or two clicks and see what each week covers.
Constraints: book tokens and fonts, light and dark, 360px phones, keyboard, reduced motion, no invented topics, static files, relative paths.

## Direction contract

THESIS: The cover is a map of the course, not a list of links. Every week is shown doing its own idea: a regression line settling, clusters forming, pixels flattening into a row. It refuses the usual same-size grid of title-and-text tiles.

OWN-WORLD: The book's blue band and dark navy chart panels (the same panels the week widgets draw on), Fraunces numerals, Figtree text, white raised cards on the grey-blue canvas. Each card carries a navy plate with a small line drawing in the chart colours the week pages use (blue, sky, yellow, green).

STORY: A student sees the whole course as a route from data to models to evaluation to text, images and clusters, picks up where they left off, or scans the cards, sees each week's topics, and jumps straight to a section.

FIRST VIEWPORT: A full-width blue band: the title "Machine Learning Practice" with a one-line lede on the left. The primary action is "Continue with Week N" if a week was opened before, else "Start with Week 1". On the right, the course route: a drawn path with a numbered stop per week (week 6 shown as not yet written), each stop linking to its card. The first row of cards begins under the band.

FORM: Varied-span card map under a route band. seed: none (pinned) "you know what each week covers, so that should be visible on its cards. the cards need to be well animated and have good effects on them"

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Motion thesis
- Focal moment: on hover or keyboard focus, a card's plate plays that week's mechanism once (the line fits, the centroids move, the axis rotates). The card itself stays still; its inner surface lifts 3px.
- Continuity: hovering a route stop highlights its card and the reverse.
- Entrance: the route draws itself and the cards rise in under 0.8s in total, once. Content is visible without JavaScript.
- Reduced motion: no movement; plates show their end state, and highlights change colour only.
