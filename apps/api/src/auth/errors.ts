export class AuthError extends Error {
  constructor(
    readonly code: string,
    readonly statusCode = 401,
    message = 'Authentication failed.',
  ) {
    super(message);
  }
}
