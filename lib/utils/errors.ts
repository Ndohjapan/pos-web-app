import CustomError from "./customError";

// Narrow an unknown catch value to a usable message
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Something went wrong";
}

// Normalize any thrown value into a CustomError with a valid HTTP status code
export function toCustomError(error: unknown, fallbackCode = 500): CustomError {
  if (
    error instanceof CustomError &&
    Number.isInteger(error.code) &&
    error.code >= 400 &&
    error.code <= 599
  ) {
    return error;
  }
  return new CustomError(getErrorMessage(error), fallbackCode);
}
