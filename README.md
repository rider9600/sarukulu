<div align="center">

<img src="public/icons/icon.svg" alt="Mana Sarukulu Logo" width="88" height="88" />

# Mana Sarukulu · మన సరుకులు

**Prepare household grocery lists in Telugu & English, get smart suggestions from past trips, and share clean list images or text directly on WhatsApp — packaged as a standalone offline Android app.**

[![Android APK](https://img.shields.io/badge/Android-Capacitor%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/rider9600/sarukulu/actions/workflows/build-android.yml)
[![PWA Ready](https://img.shields.io/badge/PWA-Live%20Web%20App-1e7428?style=for-the-badge)](https://rider9600.github.io/sarukulu/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./tsconfig.json)
[![Zero Backend](https://img.shields.io/badge/Storage-IndexedDB%20Local-4b5563?style=for-the-badge)](#architecture--tech-stack)
[![Catalogue](https://img.shields.io/badge/Items-118%20Bilingual-2e7d32?style=for-the-badge)](#catalogue--brand-preferences)

</div>

---

## Screenshots

<div align="center">

| Home & Categories | Product Catalogue | Add Item & Brands |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" alt="Home Screen" width="230" /> | <img src="docs/screenshots/category.png" alt="Category Products" width="230" /> | <img src="docs/screenshots/add-sheet.png" alt="Add Product Sheet" width="230" /> |

| My Shopping List | Share Preview (WhatsApp) | Previous Lists |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mylist.png" alt="My Shopping List" width="230" /> | <img src="docs/screenshots/share.png" alt="Share Preview" width="230" /> | <img src="docs/screenshots/history.png" alt="History" width="230" /> |

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Download & Install](#download--install)
- [Catalogue & Brand Preferences](#catalogue--brand-preferences)
- [Smart Recommendations](#smart-recommendations)
- [In-App Updates & Signed Releases](#in-app-updates--signed-releases)
- [Project Structure](#project-structure)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Local Development](#local-development)
- [Roadmap](#roadmap)

---

## Overview

**Mana Sarukulu** is a lightweight, offline-first grocery list app crafted for Telugu-speaking households. It eliminates retyping the same monthly kirana list, remembers preferred family brands, saves everything locally on the device, and shares crisp **WhatsApp-ready PNG images** or formatted text in **Telugu**, **English**, or **Both**.

No accounts. No ads. No tracking. Zero backend required.

---

## Key Features

- **Simple 3-Tab Layout** — **`Home`** (search + 12 categories), **`My List`** (items, steppers, Share, Complete Trip, and forgotten-item suggestions), and **`History`** (past trips & Repeat Last List).
- **Bilingual UI (Telugu + English)** — Switch between **Telugu + English**, **తెలుగు మాత్రమే**, or **English only** on first launch or in **Settings**. Search works in Telugu, English, and common transliterations (e.g., `biyyam`, `pappu`, `karam`, `jeera`).
- **One-Tap Quick Quantities** — Presets designed for real household shopping:
  - Weight: `25 g`, `50 g`, `100 g`, `¼ kg (250g)`, `½ kg (500g)`, `1 kg`, `2 kg`, `5 kg`
  - Volume: `50 ml`, `100 ml`, `250 ml`, `500 ml`, `1 L`, `2 L`, `5 L`
  - Count: `1`, `2`, `3`, `4`, `5`, `6`, `10`
- **Optional Brand Suggestions & Custom Brands** — Suggests popular household brands (e.g., *Lalitha / Alitha* for Rava, *Aashirvaad* for Atta, *Freedom / Gold Drop* for Oil, *Tenali Double Horse* for Dals) and lets you save new custom brands directly to any item.
- **Smart Recommendations** — Horizontally scrollable **`You may have forgotten`** bar below **My List** (up to 15 ranked missing items) that automatically refills as items are added.
- **WhatsApp Share Preview (Native Android & Web)**
  - Language toggle: **`తెలుగు` | `English` | `Both`** (defaults to `Both`).
  - **Share as Image**: Generates crisp botanical-styled PNGs via Canvas API, automatically splitting long lists into multiple readable pages (12 rows per page).
  - **Share as Text**: Clean numbered list with native Android Share sheet (`@capacitor/share` + `@capacitor/filesystem`) and browser/clipboard fallback.
- **History, Repeat List & JSON Backup** — Save completed trips, copy individual items or repeat an entire past list (**Merge** or **Replace**), and export/restore JSON backups from **Settings**.
- **Light & Dark Themes + Adjustable Text Size** — Warm cream light theme, comfortable dark theme, and `Small` / `Medium` / `Large` text scaling.
- **Real Bundled Photos** — **92 / 118** `512×512` WebP studio product photos baked right inside the app for instant offline use.

---

## Download & Install

### Option A: Standalone Android APK (Recommended)
Runs full-screen with **no browser address bar**, **100% offline** with all product images bundled inside, native Android Back button, and native WhatsApp file sharing:
1. Open the latest **[Build Android APK](https://github.com/rider9600/sarukulu/actions/workflows/build-android.yml)** run (green ✅).
2. Under **Artifacts**, click **`ManaSarukulu-debug-apk`** to download `app-debug.apk`.
3. Transfer `app-debug.apk` to your Android phone, allow **Install unknown apps** if prompted, and tap **Install**.

*(Signed releases are published automatically on [GitHub Releases](https://github.com/rider9600/sarukulu/releases) when a `v*` tag is pushed.)*

### Option B: Web App / PWA
Open **https://rider9600.github.io/sarukulu/** directly in Chrome, Safari, or Edge — works in any browser and supports **Add to Home Screen**.

---

## Catalogue & Brand Preferences

The built-in catalogue ([src/data/seed.ts](./src/data/seed.ts)) stays in sync with [sarukulu.txt](./sarukulu.txt) (**12 categories · 118 items**):

| Category | తెలుగు | Items | Photos |
| :--- | :--- | :---: | :---: |
| Rice & Grains | బియ్యం & ధాన్యాలు | 14 | 14 / 14 |
| Pulses | పప్పులు | 12 | 12 / 12 |
| Spices | మసాలా & కారం | 20 | 20 / 20 |
| Oils & Essentials | నూనెలు & అవసరాలు | 10 | 10 / 10 |
| Vegetables | కూరగాయలు | 10 | 10 / 10 |
| Fruits | పండ్లు | 6 | 6 / 6 |
| Dairy | పాలు & ఉత్పత్తులు | 5 | 5 / 5 |
| Breakfast Items | అల్పాహారం | 6 | 6 / 6 |
| Snacks | స్నాక్స్ | 10 | 9 / 10 |
| Cleaning Products | శుభ్రపరిచే వస్తువులు | 11 | Pending |
| Personal Care | వ్యక్తిగత సంరక్షణ | 6 | Pending |
| Other Household | ఇతర వస్తువులు | 8 | Pending |

Custom products (with optional preferred brands) and custom categories can be added anytime from **Home** or **Settings → Manage Products**.

---

## Smart Recommendations

Implemented locally in [src/recommendations.ts](./src/recommendations.ts) using a frequency-and-recency decay score:

$$\text{score}(p) = \sum_{L \ni p} \left(0.35 + 0.65 \times 0.5^{\,\frac{\text{ageDays}(L)}{45}}\right)$$

- Counts distinct past trips containing each product.
- Recent trips carry higher weight (45-day half-life) while regular staples remain ranked.
- Automatically excludes items already on **My List** and attaches the last recorded quantity & unit for 1-tap `Add +`.

---

## In-App Updates & Signed Releases

The standalone Android app includes an offline-safe update checker ([src/update.ts](./src/update.ts)):

1. Publishes current version metadata at `https://rider9600.github.io/sarukulu/version.json`.
2. When online inside the Android app, silently checks for newer versions and displays a dismissible **`Update available · Update`** banner on Home (plus a manual **`Check for Updates`** button in **Settings**).
3. Pushing a git tag like `v1.1` triggers [`.github/workflows/release-android.yml`](./.github/workflows/release-android.yml) to build a permanently signed **`ManaSarukulu.apk`** and publish it to GitHub Releases.

To enable permanent in-place signing, add these 4 repository secrets in **Settings → Secrets and variables → Actions**:
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

---

## Project Structure

```text
sarukulu/
├── .github/workflows/
│   ├── build-android.yml         # Automated Capacitor debug APK build
│   ├── deploy.yml                # GitHub Pages web & version.json deployment
│   └── release-android.yml       # Signed APK release on v* tags
├── android/                      # Native Capacitor Android project (in.manasarukulu.app)
├── docs/screenshots/             # Real mobile screenshots used in README
├── public/
│   ├── icons/                    # SVG & PNG launcher icons (192, 512, maskable)
│   ├── images/                   # Bundled 512×512 WebP product photos (92 items)
│   ├── manifest.webmanifest      # Web App Manifest
│   ├── sw.js                     # Offline Service Worker
│   └── version.json              # In-app update version metadata
├── src/
│   ├── data/
│   │   ├── images.ts             # Product & category ID → WebP asset map
│   │   └── seed.ts               # 12 categories, 118 items, brands & starter history
│   ├── db.ts                     # IndexedDB wrapper + localStorage fallback + backup
│   ├── i18n.ts                   # Telugu / English formatting & unit helpers
│   ├── icons.ts                  # Minimal inline SVG UI icons
│   ├── main.ts                   # 3-tab UI, sheets, modals, native Back & state
│   ├── recommendations.ts        # Frequency + recency recommendation engine
│   ├── share.ts                  # Multi-page Canvas PNG + Capacitor native share
│   ├── styles.css                # Warm cream & leaf-green design system
│   ├── types.ts                  # Strict TypeScript domain models
│   ├── update.ts                 # Offline-safe version.json update checker
│   └── vite-env.d.ts             # Vite client type declarations
├── capacitor.config.ts           # Capacitor configuration
├── index.html                    # Entry HTML + Noto Sans Telugu font links
├── package.json                  # Scripts & dependencies
├── sarukulu.txt                  # Master plain-text catalogue (no brands)
├── tsconfig.json                 # Strict TypeScript config
├── vite.config.ts                # Vite build config (base: './')
└── work.txt                      # Original product specification
```

---

## Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **UI & Styling** | Semantic HTML5 + Custom CSS tokens (Light & Dark) |
| **Application Logic** | Vanilla TypeScript (strict mode, zero UI framework overhead) |
| **Android Packaging** | Capacitor 9 (`@capacitor/android`, `@capacitor/app`, `@capacitor/share`, `@capacitor/filesystem`) |
| **Build Tool** | Vite 8 |
| **Local Storage** | IndexedDB (with `localStorage` fallback) |
| **Image Generation** | HTML5 Canvas API (multi-page PNG pagination) |
| **CI / CD** | GitHub Actions (Android APK, Signed Releases, GitHub Pages) |

---

## Local Development

```bash
# Clone & install
git clone https://github.com/rider9600/sarukulu.git
cd sarukulu
npm install

# Run local dev server (accessible on your LAN/phone)
npm run dev

# Build production web bundle & sync into Android project
npm run build
npx cap sync android
```

> **Windows PowerShell tip:** If `npm.ps1` is blocked by execution policy, use `npm.cmd` and `npx.cmd`.

---

## Roadmap

- [x] **v1.0** — Standalone Capacitor Android APK, 3-tab merged UI, 12 categories / 118 bilingual items, brand preferences, quick quantities, scrollable recommendations on My List, multi-page native WhatsApp PNG/text sharing, History, Backup & Restore, Dark Mode, **92 / 118** bundled WebP images, and in-app update checker.
- [ ] **v1.1** — Complete the remaining **26 product photos** (`Cleaning`, `Personal Care`, `Other Household`) and ship a permanently signed release APK.
- [ ] **v1.2** — Further UX polish based on real household testing on Android.

---

Private household project by [@rider9600](https://github.com/rider9600).
