const express = require('express');
const router = express.Router();
const paymentController = require('../controller/paymentController');

const token = require('../middleware/tokenMiddleware');
const rbac = require('../middleware/rbacMiddleware');

router.post(
    '/makePayment',
    token,
    paymentController.makePayment
);

router.get(
    '/getPayments',
    token,
    paymentController.getPayments
);

router.get(
    '/getPaymentById/:paymentId',
    token,
    paymentController.getPaymentById
);

router.get(
    '/getSellerPayments',
    token,
    rbac.verifySeller,
    paymentController.getSellerPayments
);

module.exports = router;