const express = require('express');
const router = express.Router();
const categoryController = require('../controller/categoryController');

const roleMiddleware = require('../middleware/rbacMiddleware');
const tokenMiddleware = require('../middleware/tokenMiddleware');

router.get(
    '/getAllCategories',
    tokenMiddleware,
    categoryController.getAllCategories
);
router.get(
    '/getCategoryById/:id',
    tokenMiddleware,
    roleMiddleware.verifyAdmin,
    categoryController.getCategoryById
);

router.get(
    "/getProducts/:categoryId",
    tokenMiddleware,
    categoryController.getProductsByCategoryId
)

router.post(
    '/createCategory',
    tokenMiddleware,
    roleMiddleware.verifyAdmin,
    categoryController.createCategory
);
router.put(
    '/updateCategory/:id',
    tokenMiddleware,
    roleMiddleware.verifyAdmin,
    categoryController.updateCategory
);
router.delete(
    '/deleteCategory/:id',
    tokenMiddleware,
    roleMiddleware.verifyAdmin,
    categoryController.deleteCategory
);

module.exports = router;