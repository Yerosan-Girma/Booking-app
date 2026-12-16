import { env } from "../config/env.js";
import { AppError } from "../utils/appError.js";

export function notFoundHandler(_request, response) {
  response.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "The requested API endpoint does not exist.",
      requestId: response.locals.requestId,
    },
  });
}

export function errorHandler(error, _request, response, _next) {
  const requestId = response.locals.requestId;

  if (error instanceof AppError) {
    const errorPayload = {
      code: error.code,
      message: error.message,
      requestId,
    };
    if (error.details !== undefined) {
      errorPayload.details = error.details;
    }
    response.status(error.status).json({ error: errorPayload });
    return;
  }

  if (error && typeof error === "object" && "status" in error && error.status === 401) {
    response.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Email or password is incorrect.",
        requestId,
      },
    });
    return;
  }

  if (error && typeof error === "object" && "status" in error && error.status === 404) {
    response.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "The requested resource could not be found.",
        requestId,
      },
    });
    return;
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    response.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "Request body must be valid JSON.",
        requestId,
      },
    });
    return;
  }

  if (!env.isProduction) {
    console.error(`[${requestId}] API request failed:`, error instanceof Error ? error.message : "Unknown error");
  }

  response.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "The request could not be completed.",
      requestId,
    },
  });
}
