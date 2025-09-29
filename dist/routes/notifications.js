"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const NotificationController_1 = require("../controllers/NotificationController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const joi_1 = __importDefault(require("joi"));
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const paramsSchema = joi_1.default.object({
    id: joi_1.default.number().integer().positive().required()
});
router.get('/', NotificationController_1.NotificationController.getNotifications);
router.get('/unread-count', NotificationController_1.NotificationController.getUnreadCount);
router.put('/:id/read', (0, validation_1.validateParams)(paramsSchema), NotificationController_1.NotificationController.markAsRead);
router.put('/mark-all-read', NotificationController_1.NotificationController.markAllAsRead);
exports.default = router;
//# sourceMappingURL=notifications.js.map