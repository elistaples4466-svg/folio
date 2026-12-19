# Folio

A Letterboxd-style tracker for books: log what you've read, rate it in half
stars, write a review, and keep a shelf of what you're reading and what's next.

**Live:** https://elistaples4466-svg.github.io/folio/

## What it does

- **Home:** a featured pick, your recent reads, and a trending row
- **Discover:** search by title or author, filter by genre
- **My Shelf:** books read, average rating and currently-reading counts, with
  tabs for Read, Currently Reading and Want to Read
- **Per book:** half-star ratings (hover the left or right half of a star),
  reading status, and a written review
- Covers load from the [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers);
  if one is missing, the card falls back to a placeholder
- Your library is saved in the browser, so it's still there next visit

The catalog is a fixed list of 20 books across sci-fi, fantasy, literary
fiction, historical fiction and non-fiction.

## How it's built

One React component file (`src/App.jsx`) with inline styles and no UI
library. State is a single `library` object keyed by book id, so ratings,
status and reviews for a book live in one entry and every view reads from
the same place.

It started as a Claude artifact, which provides a `window.storage` API.
`src/storage.js` fills in that same async `get`/`set` interface with
`localStorage` when it isn't there, so the component runs unchanged on a
normal web host.

### AI picks

The original version had an "AI picks" button that asked Claude for
recommendations based on your Read shelf. That needs an API key, and a key
can't be shipped in a static site, so the deployed build hides the button.
To turn it back on, run a small backend that accepts `{ "prompt": "..." }`
and returns `{ "text": "..." }`, then build with:

```bash
VITE_RECS_URL=https://your-backend.example.com/recs npm run build
```

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # writes the static site to docs/
```

GitHub Pages serves the `docs/` folder from `main`.

## Ideas for later

- Search Open Library instead of a fixed catalog
- Yearly reading goal and a stats page
- Export and import the library as JSON

Built with help from Claude (Anthropic).
