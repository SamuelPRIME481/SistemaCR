"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const DashboardController_1 = require("../controllers/DashboardController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/stats', DashboardController_1.DashboardController.getStats);
router.get('/recent-activity', DashboardController_1.DashboardController.getRecentActivity);
exports.default = router;
//# sourceMappingURL=dashboard.js.map