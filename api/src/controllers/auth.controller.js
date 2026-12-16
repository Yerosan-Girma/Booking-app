import * as authService from "../services/auth.service.js";
import { AppError } from "../utils/appError.js";
import { expiredSessionCookie, sessionCookie } from "../utils/cookies.js";

export async function register(request, response, next) {
  try {
    const result = await authService.register(response.locals.validated.body);
    response.setHeader("Set-Cookie", sessionCookie(result.token, result.maxAge));
    response.setHeader("Cache-Control", "no-store");
    response.status(201).json({ data: result.user });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const result = await authService.login(response.locals.validated.body);
    response.setHeader("Set-Cookie", sessionCookie(result.token, result.maxAge));
    response.setHeader("Cache-Control", "no-store");
    response.status(200).json({ data: result.user });
  } catch (error) {
    next(error);
  }
}

export async function currentUser(request, response, next) {
  try {
    const user = await authService.authenticateRequest(request);
    if (!user) {
      return next(new AppError(401, "UNAUTHENTICATED", "Sign in to continue."));
    }
    response.setHeader("Cache-Control", "no-store");
    response.status(200).json({ data: authService.toPublicUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function logout(request, response, next) {
  try {
    await authService.logout(request);
    response.setHeader("Set-Cookie", expiredSessionCookie());
    response.setHeader("Cache-Control", "no-store");
    response.sendStatus(204);
  } catch (error) {
    next(error);
  }
}
