const express = require('express');
const router = express.Router();
const controller = require('../controller/productController');

const tokenMiddleware = require('../middleware/tokenMiddleware');
const roleMiddleware = require('../middleware/rbacMiddleware');

router.get(
    '/getProducts',
    tokenMiddleware,
    // roleMiddleware.verifyAdmin,
    controller.getProducts
);

router.get(
    '/getProduct/:id',
    tokenMiddleware,
    // roleMiddleware.verifySeller,
    controller.getProductById
);
router.post(
    '/createProduct',
    tokenMiddleware,
    roleMiddleware.verifySeller,
    controller.createProduct
);
router.put(
    '/updateProduct/:id',
    tokenMiddleware,
    roleMiddleware.verifySeller,
    controller.updateProduct
);
router.delete(
    '/deleteProduct/:id',
    tokenMiddleware,
    roleMiddleware.verifySeller,
    controller.deleteProduct
);

module.exports = router;