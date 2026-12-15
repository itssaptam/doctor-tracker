import { ApiError } from '../utils/ApiError.js';

/**
 * Validates `req.params`, `req.query` and `req.body` against zod schemas and
 * exposes the parsed (coerced, defaulted) values on `req.valid`.
 */
export const validate = (schemas) => (req, _res, next) => {
  const valid = {};
  const errors = {};

  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key] ?? {});
    if (result.success) {
      valid[key] = result.data;
      continue;
    }
    for (const issue of result.error.issues) {
      const field = issue.path.join('.') || key;
      errors[field] ??= issue.message;
    }
  }

  if (Object.keys(errors).length) return next(ApiError.badRequest('Validation failed', errors));
  req.valid = valid;
  next();
};
