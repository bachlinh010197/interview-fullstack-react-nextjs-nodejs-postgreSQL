export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static badRequest(message = 'Bad request') {
    return new AppError(message, 400);
  }

  static notFound(message = 'Resource not found') {
    return new AppError(message, 404);
  }

  static internal(message = 'Internal server error') {
    return new AppError(message, 500, false);
  }
}
