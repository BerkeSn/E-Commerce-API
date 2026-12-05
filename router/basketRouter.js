const express = require('express');
const router = express.Router();
const controller = require('../controller/basketController');
const token = require('../middleware/tokenMiddleware');
const rbca = require('../middleware/rbacMiddleware');

router.get(
    '/getBasketByUser',
    token,
    controller.getBasketByUser
);

router.post(
    '/addItemToBasket',
    token,
    controller.addItemToBasket
);
router.delete(
    '/removeItemFromBasket',
    token,
    controller.removeItemFromBasket
);
router.delete(
    '/clearBasket',
    token,
    controller.clearBasket
);
router.put(
    '/updateItemQuantity',
    token,
    controller.updateItemQuantity
);

module.exports = router;