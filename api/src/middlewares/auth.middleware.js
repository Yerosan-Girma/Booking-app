import { authenticateRequest } from "../services/auth.service.js";
import { AppError } from "../utils/appError.js";

export async function requireAuth(request, response, next) {
  try {
    const user = await authenticateRequest(request);
    if (!user) {
      return next(new AppError(401, "UNAUTHENTICATED", "Sign in to continue."));
    }
    response.locals.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles) {
  const forbiddenMessage =
    roles.length === 1 && roles[0] === "admin"
      ? "Administrator access is required."
      : "You do not have permission to perform this action.";

  return (_request, response, next) => {
    const user = response.locals.user;
    if (!user) {
      return next(new AppError(401, "UNAUTHENTICATED", "Sign in to continue."));
    }
    if (!roles.includes(user.role)) {
      return next(new AppError(403, "FORBIDDEN", forbiddenMessage));
    }
    if (user.role === "admin") {
      response.locals.admin = user;
    }
    next();
  };
}

export const requireAdmin = requireRole("admin");
