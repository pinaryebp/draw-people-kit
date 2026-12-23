# The People maker and the film page

Two pages with buttons and sliders, for somebody who does not write code. They run in your browser and send nothing anywhere.

Make a one-page copy of each, then open it in Chrome or Safari:

```
node tools/one-file.js app/people-maker.html people-maker.html app/film.html film.html
```

**People maker**: hair, face, clothes, colours and body with sliders. Your people are kept in that browser. "Copy for the code" gives the numbers for `People.make()`.

**Film page**: up to 4 people, each with a list of what they do, a backdrop, a shape and a video at the end. One film is at most 60 seconds.

- Two people on one spot: a line over the picture says when, a tap goes to that moment.
- A film keeps its own copy of its people. Somebody who is changed or deleted in the maker stays the same in the film.
- Everything that comes back goes through `clean()` first: known words, numbers between their ends, real colours. **A new setting in the maker needs a line in `film.html` too** (`PICKS`, `DOTS`, `SLIDES` or `LIMITS`, with the same ends), or the film draws that person without it.
- "Save video" draws the film picture by picture in the browser, 1080 on the short side, 24 a second, and writes an MP4 itself (`mp4()`). A browser that cannot make H.264 gives a WebM file.
- The pages also know how to keep people and films on a server (`APP` in the code). That server is not in this repo.
