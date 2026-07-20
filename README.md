<<<<<<< HEAD
# Editable Data Table

A React data table for editing large datasets (10,000 + rows) with inline
editing, per-row save/cancel/undo, multi-column sorting, per-column filtering,
CSV export, and a choice of virtual scrolling or pagination for rendering.
Also Implemented a real Express API instead of client-side mock data.

## Setup

The Project setup requires Node 18+. The repo includes both the frontend file at the
root and a Express API in `server/`. I have made it to run on two terminals.

Terminal 1 — API Data server:
```bash
cd server
npm install
npm run dev        
```

Terminal 2 — frontend:
```bash
npm install
npm run dev         
```

Open `http://localhost:5173`. The frontend's dev server proxies any
`/api/*` request to `http://localhost:4000`, so
there's no CORS setup needed and no `.env` file setup requires to configure.

If the API server isn't running, the page shows an error state with a
"Retry" button instead of failing silently.

```bash
npm run build     
npm run preview   
```

## Architecture

```
data-table/
  server/              # Express API (own package.json, own node_modules)
    data.js              # Math.random() row generator, regenerated on start
    index.js              # GET /api/rows, GET /api/rows/:id, PUT /api/rows/:id
  src/                 # React frontend
    api/rowsApi.js       # fetch() wrappers: fetchRows(), updateRow(id, changes)
    context/
      tableReducer.js       # all state transitions (pure reducer)
      TableContext.jsx       # Context providers, fetch-on-mount, save/undo persistence
    components/           # UI (see below)
    utils/columns.js      # single source of truth for column config
    utils/csvExport.js    # CSV blob/download helper
```

## Backend (`server/`)

An in-memory Express API, regenerated fresh with `Math.random()` every
time the process starts (so the dataset is different on every restart,
unlike the old seeded client-side version):

- `GET /api/rows` — the full 10,000-row dataset
- `GET /api/rows/:id` — a single row
- `PUT /api/rows/:id` — update a row's editable fields (`name`, `email`,
  `department`, `salary`, `quantity`); validates the payload and returns
  `400` on bad request and `404` if the id doesn't exist.


### Frontend data flow

Loading `TableProvider` fetches `GET /api/rows` on mount. While that's
in flight the table area shows a loading message; if it fails, an error
panel with a "Retry" button enables re-trigger.

Save / Undo now talk to the API - Both are optimistic:
1. The local reducer applies the change immediately for row updates on
   screen right away, no spinner-then-render lag.
2. A `PUT /api/rows/:id` request fires in the background; the row shows
   a small "Saving…" label and its action buttons are disabled while
   it's in flight.
3. On success, the "Saving…" label just clears.
4. On failure, the row (and its undo history) is rolled back to exactly
   what it was before the action, and a dismissible red banner explains
   what failed and why — so a flaky save never leaves the UI showing
   data the server doesn't actually have.

This means Undo doesn't just pop a local history stack — it also pushes
that same value to the server, so both stay in sync.

## Components

- Toolbar.jsx — per-column filters, clear filters, CSV export, virtual/pagination toggle
- TableHeader.jsx — column headers, click/shift-click to sort
- TableShell.jsx — loading/error states + the dismissible sync-error banner around the toolbar and table
- DataTable.jsx — switches between `react-window`'s `FixedSizeList` (virtual scroll) and a sliced/paginated list
- Row.jsx — one row: read view or edit view, Save/Cancel/Undo, "Saving…" state
- EditableCell.jsx — one cell: text input, numeric input, or read-only display
- Pagination.jsx — page controls 
=======

>>>>>>> 150c0e4b89abb170615f67dfe42b2d01e1de4223
