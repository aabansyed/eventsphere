// Vercel function: poora Express backend isi project mein /api ke neeche chalta hai
const app = require('../backend/server.js');

module.exports = (req, res) => {
  // /api/portal/... -> /portal/...  (backend ke routes mein /api prefix nahi hai)
  req.url = req.url.replace(/^\/api(?=\/|\?|$)/, '') || '/';
  if (!req.url.startsWith('/')) req.url = '/' + req.url;
  return app(req, res);
};
