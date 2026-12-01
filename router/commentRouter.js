const express = require('express');
const router = express.Router();
const commentController = require('../controller/commentController');

const token = require('../middleware/tokenMiddleware');
const role = require('../middleware/rbacMiddleware');

router.post(
    '/addComment/:productId',
    token,
    commentController.addComment
)

router.put(
    '/updateComment/:commentId',
    token,
    commentController.updateComment
)

router.delete(
    '/deleteComment/:commentId',
    token,
    commentController.deleteComment
)

router.get(
    '/getUserComments',
    token,
    commentController.getUserComments
)
router.get(
    '/getProductComments/:productId',
    token,
    commentController.getProductComments
)

router.get(
    '/getCommentsByRating/:rating',
    token,
    role.verifyAdmin,
    commentController.getCommentsByRating
)

router.get(
    '/getProductCommentsByRating/:productId/:rating',
    token,
    commentController.getProductCommentsByRating
)

router.get(
    '/getComment/:commentId',
    token,
    commentController.getCommentById
)

router.get(
    '/getAllComments',
    token,
    role.verifyAdmin,
    commentController.getAllComments
)

router.get(
    '/getCommentByUserAndProduct/:userId/:productId',
    token,
    commentController.getCommentByUserAndProduct
)

module.exports = router;