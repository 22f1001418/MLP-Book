# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Students on the Machine Learning Practice (MLP) course. Most often they come back to revise, before or after a class or before an exam, and want to find a week's notes, or a section within a week, quickly.

## Product Purpose
The MLP book collects each week's interactive study notes in one site: a cover with contents, then one page per week. A visit succeeds when the student reaches the right week, or the right section, in one or two clicks and can tell what each week covers before opening it.

## Capabilities and Constraints
- Static HTML on GitHub Pages, with no build step in the repo. Relative paths, so it works under any base path.
- Shared header (week switcher, previous/next, light/dark toggle) and shared tokens in `assets/book.css` and `assets/book.js`. Each week page keeps its own CSS and JS, so one week cannot break another.
- Weeks with pages: 2, 3, 4, 5, 7, 8 (text classification and image classification), 9. Week 1 is the Pandas Visualizer, hosted at https://pandas-vision.vercel.app/. Week 6 has no notes yet.
- Never invent topics that are not in the course. Every topic named on the cover must come from a week page.
- Teacher notes, timers and class prompts stay hidden behind the Teacher toggle on week pages.

## Brand Commitments
- One common look across the book, based on week 3's light layout: the blue accent, Fraunces for display, Figtree for body text, IBM Plex Mono for code. Light and dark themes.
- The cover may take a bolder treatment than the week pages, but must use the same colours and fonts so the book feels like one book.
- Voice: plain study notes, not a lecture script.

## Evidence on Hand
Week pages in `week*/index.html`, each with its own interactive widgets. There are no testimonials, numbers of students or other claims, and none should be added.

## Product Principles
- Find it fast: any week, and any section of a week, is reachable from the cover.
- Show what is inside: each week's topics are visible on the cover before clicking.
- Only real content: the cover describes only what the week pages teach.
- One book: the cover and week pages share tokens, header and theme.

## Accessibility & Inclusion
Works with keyboard, light and dark themes, phone widths down to 360px, and reduced-motion settings.
