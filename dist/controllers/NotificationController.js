"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const errorHandler_1 = require("../middleware/errorHandler");
const Notification_1 = require("../models/Notification");
class NotificationController {
}
exports.NotificationController = NotificationController;
_a = NotificationController;
NotificationController.getNotifications = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    const notifications = await Notification_1.NotificationModel.findByUser(userId, { page, limit });
    const total = await Notification_1.NotificationModel.countByUser(userId);
    res.json({
        message: 'Notificações obtidas com sucesso',
        data: {
            data: notifications,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    });
});
NotificationController.markAsRead = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const userId = req.user?.id;
    const notificationId = parseInt(id);
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    if (isNaN(notificationId)) {
        res.status(400).json({ error: 'ID de notificação inválido' });
        return;
    }
    await Notification_1.NotificationModel.markAsRead(notificationId, userId);
    res.json({
        message: 'Notificação marcada como lida',
        data: { success: true }
    });
});
NotificationController.markAllAsRead = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    await Notification_1.NotificationModel.markAllAsRead(userId);
    res.json({
        message: 'Todas as notificações foram marcadas como lidas',
        data: { success: true }
    });
});
NotificationController.getUnreadCount = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    const count = await Notification_1.NotificationModel.getUnreadCount(userId);
    res.json({
        message: 'Contagem de notificações não lidas obtida com sucesso',
        data: { count }
    });
});
//# sourceMappingURL=NotificationController.js.map