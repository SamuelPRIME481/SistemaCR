"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSystemConfigSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.updateSystemConfigSchema = joi_1.default.object({
    sla_first_response_hours: joi_1.default.number().integer().min(1).max(168).optional(),
    sla_resolution_hours: joi_1.default.number().integer().min(1).max(720).optional(),
    reopen_days: joi_1.default.number().integer().min(1).max(30).optional(),
    max_file_size: joi_1.default.number().integer().min(1024).max(104857600).optional(),
    allowed_file_types: joi_1.default.string().min(1).max(500).optional(),
    email_notifications: joi_1.default.boolean().optional(),
    system_name: joi_1.default.string().min(1).max(255).optional(),
    system_version: joi_1.default.string().min(1).max(50).optional()
}).min(1).unknown(false).messages({
    'object.min': 'Pelo menos um campo deve ser fornecido para atualização',
    'object.unknown': 'Campo não permitido: {{#label}}'
});
//# sourceMappingURL=system.js.map