// Buyers who closed the page: payment ID + the email used at checkout gives a fresh link.
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.guard(req, res, 'POST')) return;
  const { payment, email } = L.bodyOf(req), no = () => res.status(404).json({ error: 'No completed payment matches that ID and email.' });
  if (!L.validId(payment) || !payment.startsWith('pay_') || !L.validEmail(email)) return no();
  try {
    const paid = await L.confirmPaid(payment);
    if (!paid || !L.same(paid.email, email.trim().toLowerCase())) return no();
    res.status(200).json({ link: L.makeLink(paid.id, payment), hours: L.LINK_HOURS, licence: payment, name: paid.product.name });
  } catch (e) { if (e.status === 400 || e.status === 404) return no(); console.error('recover', e.message); res.status(502).json({ error: 'Please try again in a minute.' }); }
};
