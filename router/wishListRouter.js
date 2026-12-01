const express = require('express');
const router = express.Router();
const controller = require('../controller/wishListController');

const roleMiddleware = require('../middleware/rbacMiddleware');
const tokenMiddleware = require('../middleware/tokenMiddleware');

router.get(
    '/getAllWishLists',
    tokenMiddleware,
    roleMiddleware.verifyAdmin,
    controller.getAllWishLists
);
router.get(
    '/getWishListById/:id',
    tokenMiddleware,
    roleMiddleware.verifyAdmin,
    controller.getWishListById
);

router.get(
    '/getWishListByUserId/:userId',
    tokenMiddleware,
    controller.getWishListByUserId
)

router.post(
    '/createWishList',
    tokenMiddleware,
    controller.createWishList
);

router.delete(
    '/deleteWishList/:id',
    tokenMiddleware,
    controller.deleteWishList
);

module.exports = router;