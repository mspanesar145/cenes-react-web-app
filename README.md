# Cenes — Interactive Web Demo

A responsive React + Vite prototype of Cenes, with **no backend APIs**.

## Requirements
- Node.js 18 or newer
- npm

## Run
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Build for static hosting
```bash
npm run build
npm run preview
```
The production static site is in `dist/`.

## Included workflows
- User dashboard and separate Admin dashboard (switch via left sidebar)
- Upcoming, past and owned events
- Create, edit and delete events
- Upload event cover images (max 2 MB for browser storage)
- Monthly simulated availability and member free/busy filters
- Event detail with owner gradient ring and owner checkmark
- Event chat with browser-local message persistence
- Invitation card preview and share-link controls
- Me Time creation and repeat options
- Calendar and demo profile/preferences
- Responsive desktop/mobile browser layout

## Important limitations
- **No APIs or authentication.** The User/Admin switch demonstrates UI only; it does not enforce security.
- Data is stored in the current browser's `localStorage`, not shared across users/devices. Clearing site data resets changes.
- Availability is deterministic sample data, not actual scheduling information.
- Invitation URLs are mock previews; events created in one browser are not available to other devices. Production invitation tokens require backend APIs.
- Chat is local to the current browser and is not real-time multiuser chat.
- Admin statistics are illustrative.
- Calendar sync toggles do not connect to Google or Outlook.
- Uploaded images are stored as data URLs in browser storage; large collections may exceed browser quotas.
- This is a design/interaction prototype, not a production-ready implementation.
