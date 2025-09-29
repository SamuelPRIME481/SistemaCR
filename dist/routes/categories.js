"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const CategoryController_1 = require("../controllers/CategoryController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const category_1 = require("../schemas/category");
const types_1 = require("../types");
const joi_1 = __importDefault(require("joi"));
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.use((0, auth_1.authorize)(types_1.UserRole.ADMIN));
const paramsSchema = joi_1.default.object({
    id: joi_1.default.number().integer().positive().required()
});
router.post('/', (0, validation_1.validate)(category_1.createCategorySchema), CategoryController_1.CategoryController.create);
router.get('/', (0, validation_1.validateQuery)(category_1.categoryQuerySchema), CategoryController_1.CategoryController.findAll);
router.get('/active', CategoryController_1.CategoryController.findActive);
router.get('/stats', CategoryController_1.CategoryController.getStats);
router.get('/:id', (0, validation_1.validateParams)(paramsSchema), CategoryController_1.CategoryController.findById);
router.put('/:id', (0, validation_1.validateParams)(paramsSchema), (0, validation_1.validate)(category_1.updateCategorySchema), CategoryController_1.CategoryController.update);
router.delete('/:id', (0, validation_1.validateParams)(paramsSchema), CategoryController_1.CategoryController.delete);
exports.default = router;
//# sourceMappingURL=categories.js.map