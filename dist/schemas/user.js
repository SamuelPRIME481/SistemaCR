"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userQuerySchema = exports.changePasswordSchema = exports.updateUserSchema = exports.createUserSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.createUserSchema = joi_1.default.object({
    name: joi_1.default.string().min(2).max(255).required(),
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required(),
    role: joi_1.default.string().valid('user', 'attendant', 'admin').required(),
    is_active: joi_1.default.boolean().default(true)
});
exports.updateUserSchema = joi_1.default.object({
    name: joi_1.default.string().min(2).max(255).optional(),
    email: joi_1.default.string().email().optional(),
    role: joi_1.default.string().valid('user', 'attendant', 'admin').optional(),
    is_active: joi_1.default.alternatives().try(joi_1.default.boolean(), joi_1.default.number().integer().valid(0, 1)).optional()
}).min(1).unknown(false).messages({
    'object.min': 'Pelo menos um campo deve ser fornecido para atualização',
    'object.unknown': 'Campo não permitido: {{#label}}'
});
exports.changePasswordSchema = joi_1.default.object({
    newPassword: joi_1.default.string().min(6).required()
});
exports.userQuerySchema = joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(100).default(20),
    search: joi_1.default.string().max(255),
    role: joi_1.default.string().valid('user', 'attendant', 'admin')
});
//# sourceMappingURL=user.js.map