# MLP book

Study notes for Machine Learning Practice. Static HTML, no build step.

- `index.html`: cover and contents
- `assets/book.css`, `assets/book.js`: colours, header, contents sheet
- `assets/chapter.css`, `assets/chapter.js`: the inside of a chapter (opening scene, section spine, headings, ending)
- `weekN/index.html`: one self-contained page per topic (`week8` is text, `week8-images` is images)
- Week 1 has no folder: it links to https://pandas-vision.vercel.app/

Preview locally with `python3 -m http.server` and open http://localhost:8000/

## Adding a week

1. Add a line to `WEEKS` in `assets/book.js` and a card in `index.html`. Topic search reads the card's section list.
2. Give the week a hue in `assets/book.css`: copy one week's `data-ch` rules and change the colours.
3. In the page: set `data-ch` on `<html>`, copy the `<section class="op">` block from another week, load `chapter.css` after the page's own styles and `chapter.js` after the pager.
4. Add the week's opening to `SCENES` in `assets/chapter.js`. Without one the opening shows only its title and text.
5. When a shared asset changes, raise the `?v=` number on every page so nobody gets a cached copy.
