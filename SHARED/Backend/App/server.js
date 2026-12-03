// [SHARED] HTTP server bootstrap.
const app = require('./app');
const env = require('../Config/env');

const server = app.listen(env.PORT, () => {
  console.log(`[M4] API ready on http://localhost:${env.PORT}/api/v1/health`);
});

function shutdown(signal) {
  console.log(`\n[${signal}] closing server...`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
