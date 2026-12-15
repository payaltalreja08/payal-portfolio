const pino = require('pino');

function createLogger(config) {
  return pino({
    level: config.isTest ? 'silent' : config.LOG_LEVEL,
    base: { service: 'portfolio' },
    timestamp: pino.stdTimeFunctions.isoTime,
    // Never log request bodies or credentials.
    redact: ['req.headers.authorization', 'req.headers.cookie']
  });
}
module.exports = { createLogger };
