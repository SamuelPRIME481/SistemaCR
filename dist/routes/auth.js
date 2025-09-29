"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthController_1 = require("../controllers/AuthController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const auth_2 = require("../schemas/auth");
const router = (0, express_1.Router)();
router.post('/login', (0, validation_1.validate)(auth_2.loginSchema), AuthController_1.AuthController.login);
router.post('/register', (0, validation_1.validate)(auth_2.registerSchema), AuthController_1.AuthController.register);
router.post('/reset-password', AuthController_1.AuthController.resetPassword);
router.use(auth_1.authenticate);
router.post('/logout', AuthController_1.AuthController.logout);
router.post('/refresh-token', AuthController_1.AuthController.refreshToken);
router.post('/change-password', (0, validation_1.validate)(auth_2.changePasswordSchema), AuthController_1.AuthController.changePassword);
router.get('/profile', AuthController_1.AuthController.getProfile);
router.put('/profile', AuthController_1.AuthController.updateProfile);
exports.default = router;
//# sourceMappingURL=auth.js.map