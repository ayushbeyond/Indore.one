// Step 3: stream the file from the private Blob store. The store address never reaches the browser.
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.guard(req, res, 'GET')) return;
  const p = L.readLink(req.query || {});
  if (p === 'expired') return res.status(410).send('This link has expired. Use "Get my files again" on indore.one/asset/rajwada-3d/ for a new one.');
  if (!p) return res.status(403).send('This link is not valid.');
  const token = L.env('BLOB_READ_WRITE_TOKEN'), store = (token.split('_')[3] || '').toLowerCase();   // vercel_blob_rw_<store>_<secret>
  const r = await fetch(`https://${store}.private.blob.vercel-storage.com/${p.file}`, { headers: { Authorization: 'Bearer ' + token } }).catch(() => null);
  if (!r || !r.ok || !r.body) { console.error('download', p.file, r && r.status); return res.status(502).send('The file is briefly unavailable. Please try again, or message us on WhatsApp.'); }
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${p.file.split('/').pop()}"`);
  res.setHeader('X-Robots-Tag', 'noindex');
  if (r.headers.get('content-length')) res.setHeader('Content-Length', r.headers.get('content-length'));
  await pipeline(Readable.fromWeb(r.body), res).catch(() => {});
};
