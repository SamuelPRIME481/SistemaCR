"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const UserController_1 = require("../controllers/UserController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const user_1 = require("../schemas/user");
const types_1 = require("../types");
const joi_1 = __importDefault(require("joi"));
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.use((0, auth_1.authorize)(types_1.UserRole.ADMIN));
const paramsSchema = joi_1.default.object({
    id: joi_1.default.string().pattern(/^\d+$/).required()
});
router.post('/', (0, validation_1.validate)(user_1.createUserSchema), UserController_1.UserController.create);
router.get('/', (0, validation_1.validateQuery)(user_1.userQuerySchema), UserController_1.UserController.findAll);
router.get('/stats', UserController_1.UserController.getStats);
router.get('/generate-password', UserController_1.UserController.generatePassword);
router.get('/:id', (0, validation_1.validateParams)(paramsSchema), UserController_1.UserController.findById);
router.put('/:id', (0, validation_1.validateParams)(paramsSchema), (0, validation_1.validate)(user_1.updateUserSchema), UserController_1.UserController.update);
router.delete('/:id', (0, validation_1.validateParams)(paramsSchema), UserController_1.UserController.delete);
router.post('/:id/reset-password', (0, validation_1.validateParams)(paramsSchema), (0, validation_1.validate)(user_1.changePasswordSchema), UserController_1.UserController.resetPassword);
exports.default = router;
//# sourceMappingURL=users.js.map