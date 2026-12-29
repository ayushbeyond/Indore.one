// Step 2: check Razorpay's signature, confirm the payment, hand back an expiring link.
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.guard(req, res, 'POST')) return;
  const { razorpay_order_id: order, razorpay_payment_id: pay, razorpay_signature: sig } = L.bodyOf(req);
  if (!L.validId(order) || !L.validId(pay) || !L.same(sig, L.hmac(L.env('RAZORPAY_KEY_SECRET'), `${order}|${pay}`))) return res.status(400).json({ error: 'Payment could not be verified' });
  try {
    const paid = await L.confirmPaid(pay);
    if (!paid || paid.order !== order) return res.status(402).json({ error: 'This payment is not complete yet. Try "Get my files again" in a minute.' });
    res.status(200).json({ link: L.makeLink(paid.id, pay), hours: L.LINK_HOURS, licence: pay, name: paid.product.name });
  } catch (e) { console.error('verify', e.message); res.status(502).json({ error: 'Payment received, but the link failed. Use "Get my files again" with your payment ID.' }); }
};
