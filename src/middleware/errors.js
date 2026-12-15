class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status; this.code = code; this.details = details;
  }
}

const wantsJson = req => req.originalUrl.startsWith('/api/') || req.accepts(['html', 'json']) === 'json';

function notFound(req, res, next) {
  if (wantsJson(req)) return next(new AppError(404, 'not_found', 'Resource not found'));
  res.status(404).render('error', { title: 'Page not found', code: 404, message: 'That page does not exist.', cls: 'page-error' });
}

// Centralised error handling: one place decides the status code, the log line and the response shape.
function errorHandler(logger, config) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    let status = err.status || err.statusCode || 500;
    let code = err.code && typeof err.code === 'string' ? err.code : 'internal_error';
    let message = err.message;
    if (err.type === 'entity.parse.failed') { status = 400; code = 'invalid_json'; message = 'Request body is not valid JSON'; }
    if (err.type === 'entity.too.large') { status = 413; code = 'payload_too_large'; message = 'Request body too large'; }
    if (status >= 500) { logger.error({ err, path: req.path }, 'unhandled error'); message = 'Something went wrong on the server'; code = 'internal_error'; }
    else logger.warn({ code, status, path: req.path }, 'request rejected');

    if (wantsJson(req)) {
      return res.status(status).json({ error: { code, message, ...(err.details ? { details: err.details } : {}) } });
    }
    res.status(status).render('error', { title: 'Error', code: status, message, cls: 'page-error' });
  };
}

module.exports = { AppError, notFound, errorHandler };
