"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemConfigController = void 0;
const errorHandler_1 = require("../middleware/errorHandler");
const SystemConfig_1 = require("../models/SystemConfig");
const system_1 = require("../schemas/system");
class SystemConfigController {
}
exports.SystemConfigController = SystemConfigController;
_a = SystemConfigController;
SystemConfigController.getSystemConfig = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const config = await SystemConfig_1.SystemConfigModel.getSystemConfig();
    res.json({
        message: 'Configurações do sistema obtidas com sucesso',
        data: config
    });
});
SystemConfigController.updateSystemConfig = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = system_1.updateSystemConfigSchema.validate(req.body);
    if (error) {
        res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
        return;
    }
    const updatedConfig = await SystemConfig_1.SystemConfigModel.updateSystemConfig(value);
    res.json({
        message: 'Configurações do sistema atualizadas com sucesso',
        data: updatedConfig
    });
});
SystemConfigController.getSystemStats = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const stats = await SystemConfig_1.SystemConfigModel.getSystemStats();
    res.json({
        message: 'Estatísticas do sistema obtidas com sucesso',
        data: stats
    });
});
//# sourceMappingURL=SystemConfigController.js.map