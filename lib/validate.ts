/** Small dependency-free input validation helpers for API routes. */

export function asString(value: unknown, field: string, max = 500): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationError(`${field} is required`);
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }
  return trimmed;
}

export function optionalString(
  value: unknown,
  field: string,
  max = 5000
): string {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string") {
    throw new ValidationError(`${field} must be text`);
  }
  if (value.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }
  return value;
}

export function asInt(value: unknown, field: string, min = 0): number {
  const n =
    typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new ValidationError(`${field} must be a whole number`);
  }
  if (n < min) {
    throw new ValidationError(`${field} must be at least ${min}`);
  }
  return n;
}

export function asBool(value: unknown): boolean {
  return value === true || value === "true";
}

export function asEmail(value: unknown): string {
  const email = asString(value, "Email", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError("Please enter a valid email address");
  }
  return email;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function isValidationError(err: unknown): err is ValidationError {
  return err instanceof ValidationError;
}
