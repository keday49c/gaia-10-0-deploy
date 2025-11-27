export class APIError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'APIError';
    // Captura o stack trace, excluindo o construtor da APIError
    Error.captureStackTrace(this, this.constructor);
  }
}
