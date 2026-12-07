const express = require('express');
const router = express.Router();
const returnController = require('../controller/returnController');

const rbac = require('../middleware/rbacMiddleware');
const tokenMiddleware = require('../middleware/tokenMiddleware');

router.post(
    '/createReturn',
    tokenMiddleware,
    returnController.createReturn
);
router.get(
    '/getReturns',
    tokenMiddleware,
    returnController.getReturns
);
router.get(
    '/getReturnById/:returnId',
    tokenMiddleware,
    returnController.getReturnById
);

router.get(
    '/getSellerReturns',
    tokenMiddleware,
    rbac.verifySeller,
    returnController.getSellerReturns
);

router.put(
    '/updateReturnStatus/:returnId',
    tokenMiddleware,
    rbac.verifySeller,
    returnController.updateReturnStatus
);


module.exports = router;