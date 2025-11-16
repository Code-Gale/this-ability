"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
function errorHandler(err, _req, res, _next) {
    const status = err.status || 500;
    const code = err.code || (status === 400 ? 'BAD_REQUEST' : status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR');
    const payload = {
        error: {
            code,
            message: err.message || 'Server error',
            details: err.details || undefined
        }
    };
    if (status >= 500) {
        // minimal logging; structured logger handled elsewhere
        // eslint-disable-next-line no-console
        console.error('Unhandled Error:', err);
    }
    res.status(status).json(payload);
}
