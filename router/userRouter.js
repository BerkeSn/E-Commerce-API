const express = require('express');
const router = express.Router();

const controller = require('../controller/userController');
const tokenMiddleware = require('../middleware/tokenMiddleware');

router.post(
    '/register',
    controller.register
);
router.post(
    '/login',
    controller.login
);
router.get(
    '/getUsers',
    tokenMiddleware,
    controller.getUsers
);
router.get(
    "/getUserById/:id",
    tokenMiddleware,
    controller.getUserById
);
router.post(
    '/getUserByRole',
    tokenMiddleware,
    controller.getUserByRole
);

router.put(
    '/resetPassword',
    controller.resetPassword
);

router.put(
    '/changePassword',
    tokenMiddleware,
    controller.changePassword
);

module.exports = router;