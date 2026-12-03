import { ApiError } from '../utils/apiResponse.js';

// Validates req.body/query/params against a Zod schema and replaces them
// with the parsed (type-coerced) values, keeping validation out of controllers.
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const details = result.error.flatten().fieldErrors;
      return next(new ApiError(422, 'Validation failed', details));
    }

    // Express 5 makes req.query a getter-only accessor, so mutate in place
    // instead of reassigning it.
    if (result.data.body) req.body = result.data.body;
    if (result.data.query) Object.assign(req.query, result.data.query);
    if (result.data.params) Object.assign(req.params, result.data.params);

    next();
  };
}
