// Shared store logic. Files starting with "_" are not exposed as endpoints by Vercel.
// Settings live in Vercel > Project > Settings > Environment Variables, never in this repo:
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET   from the Razorpay dashboard
//   BLOB_READ_WRITE_TOKEN                  added by Vercel when a PRIVATE Blob store is connected
//   STORE_OPEN = 1                         set only after Razorpay approves indore.one
const crypto = require('crypto');

// The only place prices are charged from. Amounts are in paise.
const PRODUCTS = {
  images:     { name: 'Rajwada Image Pack',             amount: 49900,  file: 'rajwada/Rajwada_Image_Pack.zip' },
  model:      { name: 'Rajwada 3D Model, Personal',     amount: 199900,  file: 'rajwada/Rajwada_3D_Personal.zip' },
  commercial: { name: 'Rajwada 3D Model, Commercial',   amount: 799900, file: 'rajwada/Rajwada_3D_Commercial.zip' },
};
const LINK_HOURS = 48;

const env = k => (process.env[k] || '').trim();
const isOpen = () => env('STORE_OPEN') === '1' && !!env('RAZORPAY_KEY_ID') && !!env('RAZORPAY_KEY_SECRET') && !!env('BLOB_READ_WRITE_TOKEN');
const hmac = (key, text) => crypto.createHmac('sha256', key).update(text).digest('hex');
function same(a, b) { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); }

async function razorpay(path, body) {
  const r = await fetch('https://api.razorpay.com/v1' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Basic ' + Buffer.from(env('RAZORPAY_KEY_ID') + ':' + env('RAZORPAY_KEY_SECRET')).toString('base64'), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((data.error && data.error.description) || 'Razorpay request failed'); e.status = r.status; throw e; }
  return data;
}

// Download links carry their own expiry and are signed with a key derived from the Razorpay secret.
const linkKey = () => hmac(env('RAZORPAY_KEY_SECRET'), 'indore.one download links v1');
function makeLink(product, paymentId) {
  const exp = Math.floor(Date.now() / 1000) + LINK_HOURS * 3600, q = `${product}.${paymentId}.${exp}`;
  return `/api/download?p=${product}&id=${encodeURIComponent(paymentId)}&e=${exp}&s=${hmac(linkKey(), q)}`;
}
function readLink({ p, id, e, s }) {
  if (!Object.hasOwn(PRODUCTS, String(p)) || !s || !same(s, hmac(linkKey(), `${p}.${id}.${e}`))) return null;
  return Number(e) > Date.now() / 1000 ? PRODUCTS[p] : 'expired';
}

// Confirms with Razorpay that this payment is real, complete, and for one of our products.
async function confirmPaid(paymentId) {
  let pay = await razorpay('/payments/' + encodeURIComponent(paymentId));
  if (!pay.order_id) return null;
  const order = await razorpay('/orders/' + encodeURIComponent(pay.order_id));
  const id = order.notes && order.notes.product, product = Object.hasOwn(PRODUCTS, String(id)) ? PRODUCTS[id] : null;
  if (!product || order.notes.site !== 'indore.one' || pay.currency !== 'INR' || pay.amount !== order.amount) return null;
  if (pay.status === 'authorized') pay = await razorpay(`/payments/${encodeURIComponent(paymentId)}/capture`, { amount: pay.amount, currency: 'INR' });
  if (pay.status !== 'captured' || pay.amount_refunded) return null;
  return { id, product, email: String(order.notes.email || '').toLowerCase(), order: order.id };
}

function guard(req, res, method) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== method) { res.setHeader('Allow', method); res.status(405).json({ error: 'Method not allowed' }); return false; }
  if (!isOpen()) { res.status(503).json({ error: 'Online checkout is not open yet. Please order on WhatsApp.' }); return false; }
  return true;
}
function bodyOf(req) { let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } } return b && typeof b === 'object' ? b : {}; }
const validId = v => typeof v === 'string' && /^(pay|order)_[A-Za-z0-9]{6,40}$/.test(v);
const validEmail = v => typeof v === 'string' && v.length < 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

module.exports = { PRODUCTS, LINK_HOURS, env, isOpen, hmac, same, razorpay, makeLink, readLink, confirmPaid, guard, bodyOf, validId, validEmail };
