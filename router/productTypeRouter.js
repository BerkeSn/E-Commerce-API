const express = require('express');
const router = express.Router();
const controller = require('../controller/productTypeController');
const verifyAdmin = require('../middleware/rbacMiddleware');
const token = require('../middleware/tokenMiddleware');

router.get(
    '/getProductTypes',
    token,
    verifyAdmin.verifyAdmin,
    controller.getProductTypes
);

router.get(
    '/getProductTypeById/:id',
    token,
    verifyAdmin.verifyAdmin,
    controller.getProductTypeById
);

router.post(
    '/createProductType',
    token,
    verifyAdmin.verifyAdmin,
    controller.createProductType
);

router.put(
    '/updateProductType/:id',
    token,
    verifyAdmin.verifyAdmin,
    controller.updateProductType
);

router.delete(
    '/deleteProductType/:id',
    token,
    verifyAdmin.verifyAdmin,
    controller.deleteProductType
);

router.post(
    '/addProductTypeToCategory',
    token,
    verifyAdmin.verifyAdmin,
    controller.addProductTypeToCategory
);

module.exports = router;