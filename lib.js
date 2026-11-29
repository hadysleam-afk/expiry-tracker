// Pure logic: expiry status and return lists
const DAY = 86400000;
function daysLeft(expiry, now = new Date()) {
  const e = new Date(expiry + 'T00:00:00Z');
  const n = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((e.getTime() - n) / DAY);
}
function status(days, warn = 90) {
  if (days < 0) return 'expired';
  if (days <= 30) return 'critical';
  if (days <= warn) return 'soon';
  return 'ok';
}
function validate(b) {
  const errors = [];
  const name = String(b.name || '').trim();
  if (!name || name.length > 120) errors.push('name');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.expiry || '') || isNaN(new Date(b.expiry))) errors.push('expiry');
  const qty = Number(b.qty);
  if (!Number.isInteger(qty) || qty < 0 || qty > 100000) errors.push('qty');
  const price = b.price === undefined || b.price === '' ? 0 : Number(b.price);
  if (!Number.isFinite(price) || price < 0 || price > 1000000) errors.push('price');
  const supplier = String(b.supplier || '').trim().slice(0, 80);
  const barcode = String(b.barcode || '').trim().slice(0, 40);
  const batch = String(b.batch || '').trim().slice(0, 40);
  return { errors, value: { name, expiry: b.expiry, qty, price, supplier, barcode, batch } };
}
function enrich(items, now = new Date()) {
  return items.map(i => { const d = daysLeft(i.expiry, now); return { ...i, days: d, status: status(d) }; });
}
// Items to send back, grouped by supplier
function returnsBySupplier(items, now = new Date()) {
  const out = {};
  for (const i of enrich(items, now)) {
    if (i.status === 'expired' || i.status === 'critical') {
      const s = i.supplier || 'بدون مورد';
      (out[s] = out[s] || []).push({ name: i.name, batch: i.batch, qty: i.qty, value: (i.price || 0) * i.qty, expiry: i.expiry, days: i.days });
    }
  }
  return out;
}
function summary(items, now = new Date()) {
  const e = enrich(items, now);
  const r = { total: e.length, counts: { expired: 0, critical: 0, soon: 0, ok: 0 }, lossValue: 0, atRiskValue: 0, months: [0, 0, 0, 0, 0, 0] };
  for (const i of e) {
    r.counts[i.status]++;
    const v = (i.price || 0) * i.qty;
    if (i.status === 'expired') r.lossValue += v;
    if (i.status === 'critical' || i.status === 'soon') r.atRiskValue += v;
    if (i.days >= 0 && i.days < 180) r.months[Math.floor(i.days / 30)]++;
  }
  return r;
}
module.exports = { summary, daysLeft, status, validate, enrich, returnsBySupplier };
