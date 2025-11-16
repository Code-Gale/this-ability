"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid payload', details: result.error.issues } });
        }
        req.body = result.data;
        next();
    };
}
