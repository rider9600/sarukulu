# Mana Sarukulu · మన సరుకులు

Mobile-first, offline-capable Progressive Web App (PWA) for preparing household grocery lists in **Telugu** and **English** and sharing them with a local shopkeeper via **WhatsApp** as clean paginated PNG images or formatted text.

## Features

- **Bilingual UI**: Switch between **Telugu + English**, **Telugu only**, or **English only** (first-launch picker + Settings).
- **Home**: Active list summary, Telugu/English search, **Smart Recommendations** ("You may have forgotten"), Quick Actions, Frequently Bought, and Recently Added.
- **Catalogue**: 12 built-in grocery categories with 80+ Telugu/English household items, plus custom products and categories.
- **Add Product Bottom Sheet**: Quantity stepper, units (`kg`, `g`, `L`, `ml`, `pkt`, `pcs`, `dozen`), optional note, and duplicate handling.
- **My List**: Purchased checkmarks, inline quantity steppers, delete item, clear list (with confirmation), and **Complete Trip** (saves to History and clears active list).
- **Smart Recommendations**: Local frequency-and-recency algorithm using past lists. Excludes active-list items, allows dismissing, and supports 1-tap Add with last recorded quantity/unit.
- **Share Preview & WhatsApp**:
  - Toggle `తెలుగు` / `English` / `Both` (defaults to `Both`).
  - **Share as Image**: Renders a readable botanical-styled PNG via the Canvas API, automatically splitting long lists into multiple pages at the same readable font size.
  - **Share as Text**: Formatted plain text for Web Share API / clipboard.
  - Fallback PNG download + text share when file sharing is unavailable.
- **History**: Chronological past trips with detail view, selective item copy, and **Repeat List** (Merge or Replace).
- **Settings**: Language, Text Size (`Small` / `Medium` / `Large`), Theme (`Light` / `Dark`), Custom Products & Categories, and JSON Backup & Restore.
- **Offline Support**: IndexedDB local persistence + Service Worker + PWA manifest.

## MVP Defaults Chosen for Open Decisions

1. **Recommendation Add**: One-tap adds immediately using the last recorded quantity and unit (or product default), with an **Edit** link in the toast to adjust quantity/unit/note.
2. **Finishing a trip**: **Complete Trip** saves to History and clears the active list in one confirmation dialog, letting the user choose between **All items** or **Purchased items only**. The trash icon clears without saving.
3. **Repeating a list**: If the active list already has items, prompts **Merge** or **Replace**.
4. **Adding duplicates**: Keeps one row per product. When units match, adds to the existing quantity; when units differ, updates to the new quantity/unit (and updates the note if a non-empty note is provided).
5. **Share language**: Share Preview starts in **Both (Telugu + English)** by default.
6. **Image sharing fallback**: Offers **both** PNG download and text sharing if native PNG sharing is unavailable.
7. **Recommendation placement**: Shown on **Home** ("You may have forgotten") and as a compact suggestion bar on **Category** and **My List** screens.

## Tech Stack

- HTML, CSS, Vanilla TypeScript
- Vite
- IndexedDB (with `localStorage` fallback)
- Canvas API & Web Share API
- Service Worker & Web App Manifest

## Getting Started

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check and build for production
npm run preview  # Preview production build
```

## Connecting a Remote Repository

```bash
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```
