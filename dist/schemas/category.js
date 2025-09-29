"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryQuerySchema = exports.updateCategorySchema = exports.createCategorySchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.createCategorySchema = joi_1.default.object({
    name: joi_1.default.string().min(2).max(100).required(),
    description: joi_1.default.string().max(500).optional(),
    sla_first_response_hours: joi_1.default.number().integer().min(1).max(168).required(),
    sla_resolution_hours: joi_1.default.number().integer().min(1).max(720).required(),
    is_active: joi_1.default.boolean().default(true)
});
exports.updateCategorySchema = joi_1.default.object({
    name: joi_1.default.string().min(2).max(100).optional(),
    description: joi_1.default.string().max(500).optional(),
    sla_first_response_hours: joi_1.default.number().integer().min(1).max(168).optional(),
    sla_resolution_hours: joi_1.default.number().integer().min(1).max(720).optional(),
    is_active: joi_1.default.boolean().optional()
}).min(1).messages({
    'object.min': 'Pelo menos um campo deve ser fornecido para atualização'
});
exports.categoryQuerySchema = joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(100).default(20),
    search: joi_1.default.string().max(255)
});
//# sourceMappingURL=category.js.map