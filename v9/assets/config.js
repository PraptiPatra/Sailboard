/* Where the Sailboard AI server lives.
 * - Served by v9/server.js (locally or on Render): leave the address empty, the page and API share a site.
 * - Static copy (GitHub Pages): set it to your Render URL, e.g. https://sailboard.onrender.com
 * The Gemini key stays on that server; this file holds no secret. */
window.SB_API = /\.github\.io$/.test(location.hostname) ? 'https://sailboard.onrender.com' : '';
