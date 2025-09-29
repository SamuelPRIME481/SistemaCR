"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const SystemConfigController_1 = require("../controllers/SystemConfigController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const system_1 = require("../schemas/system");
const types_1 = require("../types");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.use((0, auth_1.authorize)(types_1.UserRole.ADMIN));
router.get('/config', SystemConfigController_1.SystemConfigController.getSystemConfig);
router.put('/config', (0, validation_1.validate)(system_1.updateSystemConfigSchema), SystemConfigController_1.SystemConfigController.updateSystemConfig);
router.get('/stats', SystemConfigController_1.SystemConfigController.getSystemStats);
exports.default = router;
//# sourceMappingURL=system.js.map