const { AppError } = require('./errors');

const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map(i => ({ field: i.path.join('.'), message: i.message }));
    return next(new AppError(400, 'validation_failed', 'Please check the highlighted fields', details));
  }
  req[source] = result.data;
  next();
};
module.exports = { validate };
