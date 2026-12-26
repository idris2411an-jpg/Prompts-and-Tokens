"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.safeError = safeError;
class AppError extends Error {
    status;
    code;
    constructor(status, message, code = 'REQUEST_FAILED') {
        super(message);
        this.status = status;
        this.code = code;
        this.name = 'AppError';
    }
}
exports.AppError = AppError;
function safeError(error) { return error instanceof AppError ? { status: error.status, message: error.message, code: error.code } : { status: 500, message: 'The operation failed. Check the local server log and retry.', code: 'INTERNAL_ERROR' }; }
