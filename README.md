# SlugCraft

A fast, client-side URL slug and permalink studio built for developers and content creators. Runs entirely in the browser with zero ads, zero backend latency, and clean export options.

## Features

- **Single & Batch Modes:** Convert one headline at a time or paste multiple lines at once with automatic duplicate resolution (`slug`, `slug-2`, `slug-3`).
- **Unicode & Accent Normalization:** Safely transliterates accented characters (e.g., `Café Menu & Pricing Guide` → `cafe-menu-pricing-guide`).
- **Customizable Pipeline:**
  - Separators: `-`, `_`, `.`, `/`
  - Toggle lowercase vs. preserve case
  - Optional English stop-word removal
  - Smart word-boundary max-length truncation (no sliced words or trailing separators)
  - Custom prefix and suffix support
- **Live URL Preview & SEO Check:** Displays the simulated full URL with a rule-based SEO score (`Optimal`, `Good`, `Needs work`).
- **One-Click Copy & Export:** Copy plain slugs, full URLs, or Markdown links with custom toast notifications. Export batch results directly as **CSV** or **JSON**.

## Tech Stack

- **Frontend:** React, Vite
- **Styling:** Vanilla CSS (custom dark developer-tool workbench UI)
- **Architecture:** Pure, framework-agnostic core engine modules (`slugEngine.js`, `stopWords.js`, `seoValidator.js`)

## Project Structure

```text
src/
├── core/
│   ├── slugEngine.js      # Pure slug & batch transformation pipeline
│   ├── stopWords.js       # Default filler-word set
│   └── seoValidator.js    # Rule-based SEO health scorer
├── components/
│   └── Toast.jsx          # Auto-dismissing toast notification
├── App.jsx
├── App.css
├── index.css
└── main.jsx
