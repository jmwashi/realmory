export type AuthSession = {
  expiresAt: Date;
  sessionId: string;
  userId: string;
};

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required.");
    this.name = "AuthenticationRequiredError";
  }
}

export function requireAuthenticatedSession(session: AuthSession | null | undefined): AuthSession {
  if (!session) {
    throw new AuthenticationRequiredError();
  }

  return session;
}
