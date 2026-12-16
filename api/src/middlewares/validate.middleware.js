import { AppError } from "../utils/appError.js";

export function validate(schema, { source = "body", message = "The request could not be accepted.", includeDetails = true } = {}) {
  return (request, response, next) => {
    const parsed = schema.safeParse(request[source]);
    if (!parsed.success) {
      const details = includeDetails
        ? parsed.error.issues.map(({ path, message: issueMessage }) => ({ path, message: issueMessage }))
        : [];
      return next(new AppError(400, "VALIDATION_ERROR", message, details));
    }

    response.locals.validated = {
      ...response.locals.validated,
      [source]: parsed.data,
    };
    next();
  };
}
