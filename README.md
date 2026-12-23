<div align="center">

<img src="public/icons/icon.svg" alt="Mana Sarukulu Logo" width="88" height="88" />

# Mana Sarukulu · మన సరుకులు

**Prepare household grocery lists in Telugu & English, get smart suggestions from past trips, and share clean list images or text directly on WhatsApp.**

[![PWA Ready](https://img.shields.io/badge/PWA-Offline%20Ready-1e7428?style=for-the-badge)](./public/manifest.webmanifest)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./tsconfig.json)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](./vite.config.ts)
[![Zero Backend](https://img.shields.io/badge/Storage-IndexedDB%20Local-4b5563?style=for-the-badge)](#architecture--tech-stack)
[![Catalogue](https://img.shields.io/badge/Items-118%20Bilingual-2e7d32?style=for-the-badge)](#catalogue--brand-preferences)

<br />

<img src="image.png" alt="Mana Sarukulu UI Reference" width="760" />

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [How to Install / Download the App](#how-to-install--download-the-app)
- [Catalogue & Brand Preferences](#catalogue--brand-preferences)
- [Smart Recommendations](#smart-recommendations)
- [Project Structure](#project-structure)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Local Development](#local-development)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

**Mana Sarukulu** is a lightweight, mobile-first **Progressive Web App (PWA)** crafted for Telugu-speaking households. It eliminates the hassle of typing the same monthly kirana list repeatedly, keeps every item saved locally on the device (even offline), and renders crisp, shopkeeper-friendly **WhatsApp-ready PNG images** or formatted text in **Telugu**, **English**, or **Both**.

No accounts. No ads. No cloud tracking. Zero backend dependencies.

---

## Key Features

- **Bilingual Experience (Telugu + English)**
  - Choose **Telugu + English**, **తెలుగు మాత్రమే**, or **English only** on first launch or anytime in **Settings**.
  - Search products by Telugu name, English name, or common transliterations (e.g., `biyyam`, `pappu`, `karam`, `jeera`).
- **One-Tap Quick Quantities**
  - Fast presets designed for real household buying:
    - Weight: `25 g`, `50 g`, `100 g`, `¼ kg (250g)`, `½ kg (500g)`, `1 kg`, `2 kg`, `5 kg`
    - Volume: `50 ml`, `100 ml`, `250 ml`, `500 ml`, `1 L`, `2 L`, `5 L`
    - Count: `1`, `2`, `3`, `4`, `5`, `6`, `10`
  - Custom stepper and editable numeric input available right underneath.
- **Optional Brand Suggestions & Custom Brands**
  - Every staple suggests popular household brands (e.g., *Lalitha / Alitha* for Rava, *Aashirvaad* for Wheat Flour, *Freedom / Gold Drop* for Oil, *Tenali Double Horse* for Dals).
  - Select a brand in one tap, leave it as **Any**, or save your own custom brand directly to that item for future trips.
- **Smart Recommendations ("You may have forgotten")**
  - **Home**: Circular horizontal snap-scrolling strip of your **top 15** missing staples with 1-tap `Add +` and dismiss (`×`).
  - **My List & Category**: Horizontally scrollable suggestion banner that automatically refills with the next highest-ranked item as you add items.
- **WhatsApp Share Preview (Image & Text)**
  - Toggle preview language: **`తెలుగు` | `English` | `Both`** (defaults to `Both`).
  - **Share as Image**: Generates high-resolution botanical-styled PNGs using the **Canvas API**, automatically splitting long lists into multiple readable pages (12 rows per page).
  - **Share as Text**: Clean numbered plain-text list for WhatsApp/SMS with clipboard fallback.
  - Offers **PNG download** fallback on browsers where native file sharing isn't supported.
- **History, Repeat List & Backup**
  - Save completed trips chronologically (choose **All items** or **Purchased items only**).
  - Open any past trip to copy individual items or **Repeat Whole List** (**Merge** or **Replace**).
  - Full **JSON Backup & Restore** in Settings to protect local data.
- **Comfort & Accessibility**
  - **Light (Warm Cream)** and **Dark** themes.
  - Adjustable text size: **Small**, **Medium**, **Large**.
  - **92 / 118** real `512×512` WebP studio product images bundled for offline use (remaining 26 gracefully fall back to icons).

---

## How to Install / Download the App

Mana Sarukulu is an installable **Progressive Web App (PWA)** — you install it directly from your browser with no App Store or APK required. It gets its own home-screen icon, opens full-screen like a native app, and works offline.

> **Prerequisite:** For installation and Android image sharing, open the deployed **HTTPS** URL (see [Deployment](#deployment)).

### Android (Google Chrome)
1. Open the app URL in **Chrome**.
2. Tap the **⋮ (Menu)** icon in the top-right corner.
3. Tap **Add to Home screen** or **Install app**.
4. Confirm by tapping **Install**.
5. Launch **Mana Sarukulu** directly from your home screen.

### iPhone / iPad (Safari)
1. Open the app URL in **Safari**.
2. Tap the **Share** button (square with upward arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add** in the top-right corner.

### Desktop (Chrome / Microsoft Edge)
1. Open the app URL in **Chrome** or **Edge**.
2. Click the **Install** icon inside the right edge of the address bar.
3. Click **Install** to pin it as a standalone desktop window.

---

## Catalogue & Brand Preferences

The built-in catalogue ([src/data/seed.ts](./src/data/seed.ts)) is kept in sync with [sarukulu.txt](./sarukulu.txt) and includes **12 categories · 118 everyday household items**:

| Category | తెలుగు | Items | Photo Assets |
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

Users can also add **custom products** and **custom categories** at any time from Catalogue or **Settings → Manage Products**.

---

## Smart Recommendations

Implemented locally in [src/recommendations.ts](./src/recommendations.ts) using a lightweight frequency-and-recency decay algorithm:

$$\text{score}(p) = \sum_{L \ni p} \left(0.35 + 0.65 \times 0.5^{\,\frac{\text{ageDays}(L)}{45}}\right)$$

- Counts distinct past lists containing each product.
- Recent trips carry higher weight (45-day half-life), while older staples remain represented.
- Automatically excludes items already on the **Active List** or **dismissed**.
- Attaches the **last recorded quantity & unit** for 1-tap adding (with an **Edit** link in the toast).

---

## Project Structure

```text
sarukulu/
├── public/
│   ├── icons/
│   │   └── icon.svg              # App icon (maskable SVG)
│   ├── images/                   # Bundled 512×512 WebP product photos (92 items)
│   │   ├── breakfast/
│   │   ├── dairy/
│   │   ├── fruits/
│   │   ├── oils_essentials/
│   │   ├── pulses/
│   │   ├── rice_grains/
│   │   ├── snacks/
│   │   ├── spices/
│   │   └── vegetables/
│   ├── manifest.webmanifest      # PWA install manifest
│   └── sw.js                     # Offline Service Worker
├── src/
│   ├── data/
│   │   ├── images.ts             # Product & category ID → WebP asset map
│   │   └── seed.ts               # 12 categories, 118 items, brands & starter history
│   ├── db.ts                     # IndexedDB wrapper + localStorage fallback + backup
│   ├── i18n.ts                   # Telugu / English formatting & unit helpers
│   ├── icons.ts                  # Minimal inline SVG UI icons
│   ├── main.ts                   # Screens, sheets, modals, routing & state
│   ├── recommendations.ts        # Frequency + recency recommendation engine
│   ├── share.ts                  # Text formatter + multi-page Canvas PNG generator
│   ├── styles.css                # Warm cream & leaf-green design system
│   ├── types.ts                  # Strict TypeScript domain models
│   └── vite-env.d.ts             # Vite client type declarations
├── index.html                    # Entry HTML + Noto Sans Telugu font links
├── package.json                  # Scripts & dev dependencies
├── sarukulu.txt                  # Master plain-text catalogue (no brands)
├── tsconfig.json                 # Strict TypeScript configuration
├── vite.config.ts                # Vite build configuration (base: './')
└── work.txt                      # Original product & design specification
```

---

## Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **UI & Styling** | Semantic HTML5 + Custom CSS design tokens (Light & Dark) |
| **Application Logic** | Vanilla TypeScript (strict mode, zero UI framework overhead) |
| **Build Tool** | Vite |
| **Local Database** | IndexedDB (with `localStorage` fallback) |
| **Offline Support** | Service Worker (app-shell + font caching) |
| **Installation** | Web App Manifest (`standalone`, portrait) |
| **Image Generation** | HTML5 Canvas API (multi-page PNG pagination) |
| **Sharing** | Web Share API (with PNG download & clipboard fallback) |

---

## Local Development

### Prerequisites
- **Node.js** 18+ (tested on Node v24)
- **npm**

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/rider9600/sarukulu.git
cd sarukulu

# 2. Install dependencies
npm install

# 3. Start local dev server (accessible on your LAN/phone)
npm run dev

# 4. Type-check and build production bundle into dist/
npm run build

# 5. Preview the production build locally
npm run preview
```

> **Windows PowerShell tip:** If `npm.ps1` is blocked by execution policy, use `npm.cmd` (e.g., `npm.cmd run dev`, `npm.cmd run build`).

---

## Deployment

Because the app is completely static (`base: './'`), deploying `dist/` to any HTTPS static host makes installation and WhatsApp image sharing work on mobile:

- **GitHub Pages** — Serve the `dist/` folder from `gh-pages` or via a GitHub Actions workflow.
- **Vercel / Netlify / Cloudflare Pages**
  - Build command: `npm run build`
  - Output directory: `dist`

---

## Roadmap

- [x] **v1.0** — Core PWA, 12 categories / 118 bilingual items, brand preferences, quick quantities, smart recommendations, multi-page WhatsApp PNG/text sharing, History, Backup & Restore, Dark Mode, and **92 / 118** bundled WebP images.
- [ ] **v1.1** — Complete the remaining **26 product images** (`Cleaning`, `Personal Care`, `Other Household`).
- [ ] **v2.0** — Streamline bottom navigation (fewer tabs based on real family feedback) and optional Android Trusted Web Activity (TWA) packaging.

---

## License

Private household project by [@rider9600](https://github.com/rider9600). Feel free to adapt it for personal family use.
