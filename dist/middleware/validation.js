"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = exports.validateParams = exports.validateQuery = exports.validate = void 0;
const validate = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: false
        });
        if (error) {
            res.status(400).json({
                error: 'Dados inválidos',
                details: error.details.map(detail => detail.message)
            });
            return;
        }
        next();
    };
};
exports.validate = validate;
const validateQuery = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.query);
        if (error) {
            res.status(400).json({
                error: 'Parâmetros de consulta inválidos',
                details: error.details.map(detail => detail.message)
            });
            return;
        }
        next();
    };
};
exports.validateQuery = validateQuery;
const validateParams = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.params);
        if (error) {
            res.status(400).json({
                error: 'Parâmetros inválidos',
                details: error.details.map(detail => detail.message)
            });
            return;
        }
        next();
    };
};
exports.validateParams = validateParams;
exports.validateRequest = exports.validate;
//# sourceMappingURL=validation.js.map