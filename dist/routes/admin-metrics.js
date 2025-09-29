"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AdminMetricsController_1 = require("../controllers/AdminMetricsController");
const auth_1 = require("../middleware/auth");
const auth_2 = require("../middleware/auth");
const types_1 = require("../types");
const router = (0, express_1.Router)();
router.use(auth_1.authMiddleware);
router.post('/track-activity', AdminMetricsController_1.AdminMetricsController.trackActivity);
router.use((0, auth_2.requireRole)(types_1.UserRole.ADMIN));
router.get('/overview', AdminMetricsController_1.AdminMetricsController.getSystemOverview);
router.get('/users', AdminMetricsController_1.AdminMetricsController.getUserMetrics);
router.get('/users/:userId/stats', AdminMetricsController_1.AdminMetricsController.getUserDetailedStats);
router.get('/attendants', AdminMetricsController_1.AdminMetricsController.getAttendantMetrics);
router.get('/reports/attendant-performance', AdminMetricsController_1.AdminMetricsController.getAttendantPerformanceReport);
router.get('/reports/user-activity', AdminMetricsController_1.AdminMetricsController.getUserActivityReport);
exports.default = router;
//# sourceMappingURL=admin-metrics.js.map