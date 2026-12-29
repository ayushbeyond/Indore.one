// Tells the product page whether online checkout is open.
const { isOpen } = require('./_lib');
module.exports = (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.status(200).json({ open: isOpen() }); };
