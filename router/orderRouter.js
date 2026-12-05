const express = require('express');
const router = express.Router();
const controller = require('../controller/orderController');
const token = require('../middleware/tokenMiddleware');
const rbca = require('../middleware/rbacMiddleware');

router.post(
    '/createOrderStatus',
    token,
    rbca.verifyAdmin,
    controller.createOrderStatus
);

router.put(
    '/updateStatus/:id',
    token,
    rbca.verifyAdmin,
    controller.updateStatus
);

router.delete(
    '/deleteOrderStatus/:id',
    token,
    rbca.verifyAdmin,
    controller.deleteOrderStatus
);

router.get(
    '/listOrderStatus',
    token,
    controller.listOrderStatus
);

router.get(
    '/listOrdersByUser/:userId',
    token,
    rbca.verifySeller,
    controller.listOrdersByUser
);

router.get(
    '/listOrdersByCurrentUser',
    token,
    controller.listOrdersByCurrentUser
);

router.post(
    '/createOrder',
    token,
    controller.createOrder
);

router.get(
    '/getOrderById/:id',
    token,
    controller.getOrderById
);

router.post(
    '/cancelOrder/:id',
    token,
    controller.cancelOrder
);

router.get(
    '/listOrdersByStatus/',
    token,
    controller.listOrdersByStatus
);

router.get(
    '/listSellerOrdersByStatus',
    token,
    controller.listSellerOrdersByStatus
);

router.put(
    '/updateOrderStatus/:id',
    token,
    rbca.verifyAdmin,
    controller.updateOrderStatus
);

router.get(
    '/getAllSales',
    token,
    controller.getAllSales
);

router.put(
    '/cancelSale/:id',
    token,
    rbca.verifySeller,
    controller.cancelSale
);

router.get(
    '/getSalesByProduct',
    token,
    controller.getSalesByProduct
);

module.exports = router;