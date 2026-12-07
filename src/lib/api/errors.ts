export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Zod-style field errors from a 400 response, if present. */
  get fieldErrors(): Record<string, string[]> {
    const d = this.details as { fieldErrors?: Record<string, string[]> } | undefined;
    return d?.fieldErrors ?? {};
  }
}

export function errorMessage(e: unknown, fallback = 'Something went wrong. Please try again.') {
  return e instanceof ApiError || e instanceof Error ? e.message : fallback;
}
