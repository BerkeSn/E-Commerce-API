const express = require('express');
const router = express.Router();
const controller = require('../controller/addressController');

const role = require('../middleware/rbacMiddleware');
const tokenMiddleware = require('../middleware/tokenMiddleware');

router.get(
    '/getAddresses',
    tokenMiddleware,
    role.verifyAdmin,
    controller.getAddresses
)

router.get(
    "/getUserAddresses",
    tokenMiddleware,
    controller.getUserAddresses
)

router.post(
    '/addAddress',
    tokenMiddleware,
    controller.addAddress
)

router.put(
    '/updateAddress/:id',
    tokenMiddleware,
    controller.updateAddress
)

router.delete(
    '/deleteAddress/:id',
    tokenMiddleware,
    controller.deleteAddress
)

router.get(
    '/getDefaultAddress',
    tokenMiddleware,
    controller.getDefaultAddress
)

router.put(
    '/setDefaultAddress/:id',
    tokenMiddleware,
    controller.updateDefaultAddress
)




module.exports = router;