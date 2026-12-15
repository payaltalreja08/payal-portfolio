const { createApp } = require('./src/app');

const { app, config, logger, store } = createApp();
const server = app.listen(config.PORT, () => logger.info({ port: config.PORT, env: config.NODE_ENV }, `Portfolio running at http://localhost:${config.PORT}`));

function shutdown(signal) {
  logger.info({ signal }, 'shutting down');
  store.analytics.flush();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}
['SIGINT', 'SIGTERM'].forEach(s => process.on(s, () => shutdown(s)));
