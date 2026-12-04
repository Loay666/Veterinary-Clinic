// Vercel serverless entry point.
// Vercel builds this file as a function and sends every request to it;
// it reuses the single Express app from backend/backend.js.
module.exports = require('../backend/backend');
