# متابعة الصلاحيات (Expiry Tracker)

Arabic pharmacy/grocery expiry and stock tracker. No dependencies, Node 20+.

- Colour-coded expiry status (expired, under 30 days, under 90 days)
- Search by name or barcode
- Auto-grouped return list per supplier
- Optional password via `APP_PASSWORD` environment variable (required when `NODE_ENV=production`, unless `DEMO=1` for the public sample-data demo)

```
npm start      # http://localhost:3000
npm test
```

Data is stored in a JSON file (`DATA_FILE`). On free hosting with an ephemeral disk, data resets on redeploy; use a free Postgres (Neon) for real use.

## Demo

Live demo (free Render instance, sleeps when idle, first load can take ~50 s): https://salahiyat-expiry.onrender.com
All medicines, prices and quantities on the demo are sample data, not a real pharmacy's.

## Stack

Node.js (no dependencies), vanilla JS front end, JSON file storage. Not production-grade storage: use a database for real data.
