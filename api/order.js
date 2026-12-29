// Step 1: create a Razorpay order. The browser sends only a product name, never a price.
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.guard(req, res, 'POST')) return;
  const { product, email } = L.bodyOf(req);
  if (!Object.hasOwn(L.PRODUCTS, String(product))) return res.status(400).json({ error: 'Unknown product' });
  if (!L.validEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address' });
  const p = L.PRODUCTS[product];
  try {
    const o = await L.razorpay('/orders', { amount: p.amount, currency: 'INR', receipt: 'rajwada_' + Date.now(), notes: { product, email: email.trim().toLowerCase(), site: 'indore.one' } });
    res.status(200).json({ order: o.id, amount: o.amount, key: L.env('RAZORPAY_KEY_ID'), name: p.name });
  } catch (e) { console.error('order', e.message); res.status(502).json({ error: 'Could not start the payment. Please try again.' }); }
};
