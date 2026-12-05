const db = require('../models');

module.exports = {
    // Ürüne Yorum Ekleme
    async addComment(req, res, next) {
        try {
            const userId = req.user.id;
            const { title, content, rating } = req.body;
            const productId = req.params.productId;

            if (!productId) {
                return res.status(400).json({
                    success: false,
                    message: "Ürün ID'si belirtilmelidir"
                })
            }

            const product = await db.Product.findByPk(productId);
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Ürün bulunamadı"
                });
            }

            if (!title || !content || !rating) {
                return res.status(400).json({
                    success: false,
                    message: "Tüm alanları doldurunuz"
                })
            }

            const comment = await db.Comment.create({
                userId,
                productId,
                title,
                content,
                rating
            });

            return res.status(201).json({
                success: true,
                message: "Yorum başarıyla eklendi",
                data: comment
            });

        } catch (error) {
            console.error(`addComment error:`, error)
            next(error)
        }
    },

    // Eklenilen Yorumu Güncelleme
    async updateComment(req, res, next) {
        try {
            const userId = req.user.id;
            const { title, content, rating } = req.body;
            const commentId = req.params.commentId;

            if (!commentId) {
                return res.status(400).json({
                    success: false,
                    message: "Yorum ID'si belirtilmelidir"
                });
            }

            const comment = await db.Comment.findOne(
                { where: { id: commentId, userId } }
            );

            if (!comment) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            await comment.update({ title, content, rating });

            return res.status(200).json({
                success: true,
                message: "Yorum başarıyla güncellendi",
                data: comment
            });

        } catch (error) {
            console.error(`updateComment error:`, error);
            next(error);
        }
    },

    // Yorum Silme
    async deleteComment(req, res, next) {
        try {
            const userId = req.user.id;
            const commentId = req.params.commentId;

            if (!commentId) {
                return res.status(400).json({
                    success: false,
                    message: "Yorum ID'si belirtilmelidir"
                });
            }

            const comment = await db.Comment.findOne(
                { where: { id: commentId, userId } }
            );

            if (!comment) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            await comment.destroy();

            return res.status(200).json({
                success: true,
                message: "Yorum başarıyla silindi"
            });

        } catch (error) {
            console.error(`deleteComment error:`, error);
            next(error);
        }
    },

    // Kullanıcıya ait yorumları listeleme
    async getUserComments(req, res, next) {
        try {
            const userId = req.user.id;

            const comments = await db.Comment.findAll(
                { where: { userId } }
            );

            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: comments
            });

        } catch (error) {
            console.error(`getUserComments error:`, error);
            next(error);
        }
    },

    // Ürüne ait yorumları listeleme
    async getProductComments(req, res, next) {
        try {
            const productId = req.params.productId;

            if (!productId) {
                return res.status(400).json({
                    success: false,
                    message: "Ürün ID'si belirtilmelidir"
                });
            }

            const comments = await db.Comment.findAll(
                { where: { productId } }
            );

            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: comments
            });

        } catch (error) {
            console.error(`getProductComments error:`, error);
            next(error);
        }
    },

    // rating bazlı yorum getirme
    async getCommentsByRating(req, res, next) {
        try {
            const rating = req.params.rating;

            if (!rating) {
                return res.status(400).json({
                    success: false,
                    message: "Rating belirtilmelidir"
                });
            }

            if (isNaN(rating) || rating < 1 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: "Rating 1 ile 5 arasında olmalıdır"
                });
            }

            const comments = await db.Comment.findAll(
                { where: { rating } }
            );

            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: comments
            });

        } catch (error) {
            console.error(`getCommentsByRating error:`, error);
            next(error);
        }
    },

    // Ürüne gelen yorumları rating bazında getirme
    async getProductCommentsByRating(req, res, next) {
        try {
            const { productId, rating } = req.params;

            if (!productId || !rating) {
                return res.status(400).json({
                    success: false,
                    message: "Ürün ID'si ve Rating belirtilmelidir"
                });
            }

            if (isNaN(rating) || rating < 1 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: "Rating 1 ile 5 arasında olmalıdır"
                });
            }

            const comments = await db.Comment.findAll(
                { where: { productId, rating } }
            );

            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: comments
            });

        } catch (error) {
            console.error(`getProductCommentsByRating error:`, error);
            next(error);
        }
    },

    // Id bazlı yorum getirme
    async getCommentById(req, res, next) {
        try {
            const commentId = req.params.commentId;

            if (!commentId) {
                return res.status(400).json({
                    success: false,
                    message: "Yorum ID'si belirtilmelidir"
                });
            }

            const comment = await db.Comment.findByPk(commentId);

            if (!comment) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: comment
            });

        } catch (error) {
            console.error(`getCommentById error:`, error);
            next(error);
        }
    },

    // Tüm yorumları listeleme
    async getAllComments(req, res, next) {
        try {
            const comments = await db.Comment.findAll();

            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: comments
            });

        } catch (error) {
            console.error(`getAllComments error:`, error);
            next(error);
        }
    },

    // Belirli bir kullanıcının belirli bir ürüne yaptığı yorumu getirme
    async getCommentByUserAndProduct(req, res, next) {
        try {
            const { userId, productId } = req.params;

            if (!userId || !productId) {
                return res.status(400).json({
                    success: false,
                    message: "Kullanıcı ID'si ve Ürün ID'si belirtilmelidir"
                });
            }

            const comment = await db.Comment.findAll({
                where: { userId, productId }
            });

            if (!comment || comment.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Yorum bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: comment
            });

        } catch (error) {
            console.error(`getCommentByUserAndProduct error:`, error);
            next(error);
        }
    }

};