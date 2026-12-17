# Expiry Tracker (صلاحيات) — pharmacy expiry and stock board

![Dashboard](docs/screenshots/dashboard.png)

[![Live demo](https://img.shields.io/badge/live%20demo-salahiyat--expiry.onrender.com-0f766e)](https://salahiyat-expiry.onrender.com)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933)](https://nodejs.org/)

A small, dependency-free board that answers one question for a pharmacy or grocery: which items expire soon, which have already expired, and how much money is sitting in them.

**Live demo:** [salahiyat-expiry.onrender.com](https://salahiyat-expiry.onrender.com) — sample data only. The free server sleeps, so the first load can take up to a minute.

---

## The problem

Expiry is where small pharmacies quietly lose money. The information exists — it is written on every box — but nobody wants to walk the shelves with a notebook. What is needed is a screen that sorts the shelf by date, puts a number on what is about to be lost, and gives the supplier a return list.

This tool does exactly that and nothing else: no accounting, no point of sale, no batch juggling. It is the lightweight version of the expiry problem, built to be opened on a phone during a stock round.

---

## What it does

- **Colour-coded expiry status** — expired, under 30 days, under 90 days, sound.
- **Money at risk** — totals for what has expired and what will expire within 90 days.
- **Search by name or barcode**, with filters per status.
- **Auto-grouped return list per supplier**, ready to hand to the supplier.
- **CSV export** of the current view.
- **Optional password** through `APP_PASSWORD` (required in production unless `DEMO=1` runs the public sample-data demo).

---

## Stack

| Layer | Choice |
| --- | --- |
| Server | Node.js 20+, **zero npm dependencies** |
| Front end | Hand-written HTML, CSS and JavaScript, Arabic RTL |
| Storage | A JSON data file (`DATA_FILE`) |
| Tests | `node:test` |

---

## Run it locally

```bash
npm start          # http://localhost:3000
npm test
```

Set `APP_PASSWORD` before exposing it, or `DEMO=1` to run with sample data and no password.

---

## Author

**Hady Sleam** — full-stack developer (Node.js, Laravel, SQL).

- GitHub: [@hadysleam-afk](https://github.com/hadysleam-afk)
- Portfolio: [hady-portfolio.pages.dev](https://hady-portfolio.pages.dev)

---

## Honest limits

- JSON-file storage is fine for one shelf-counting tool and not for real inventory: use a database for production data.
- On free hosting with an ephemeral disk, data resets on redeploy.
- All medicines, prices and quantities in the demo are sample data, not a real pharmacy's.
