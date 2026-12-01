const db = require('../models');

module.exports = {
    async getAllWishLists(req, res, next) {
        try {
            const wishLists = await db.WishList.findAll({
                include: [
                    {
                        model: db.Product,
                        as: 'product',
                        attributes: ['id', 'name', 'price', 'stock', 'imagre_url']
                    },
                    {
                        model: db.User,
                        as: 'user',
                        attributes: ['id', 'name']
                    }
                ],
                attributes: { exclude: ['createdAt', 'updatedAt', 'deletedAt'] }
            });
            return res.status(200).json({
                success: true,
                data: wishLists
            });
        } catch (error) {
            console.error(`getAllWishLists error:`, error)
            next(error);
        }
    },
    // Sadece bir tane isteği getirir
    async getWishListById(req, res, next) {
        try {
            const id = req.params.id;
            const userId = req.user.id;

            const wishList = await db.WishList.findByPk(id, {
                include: [
                    {
                        model: db.Product,
                        as: 'product',
                        attributes: ['id', 'name', 'price', 'stock', 'imagre_url']
                    }
                ],
                attributes: { exclude: ['createdAt', 'updatedAt', 'deletedAt'] }
            });

            if (userId !== wishList.userId) {
                return res.status(403).json({
                    success: false,
                    error: 'Bu işlemi yapma yetkisi yok'
                });
            }

            if (!wishList) {
                return res.status(404).json({
                    success: false,
                    error: 'İstek listeniz bulunamadı'
                });
            }

            return res.status(200).json({
                success: true,
                data: wishList
            });

        } catch (error) {
            console.error(`getWishListById error:`, error)
            next(error);
        }
    },
    // Kullanıcının istek listesinin tamamını getirir
    async getWishListByUserId(req, res, next) {
        try {
            const userId = req.user.id;
            const wishLists = await db.WishList.findAll({
                where: { userId },
                include: [
                    {
                        model: db.Product,
                        as: 'product',
                        attributes: ['id', 'name', 'price', 'stock', 'imagre_url']
                    }
                ],
                attributes: { exclude: ['createdAt', 'updatedAt', 'deletedAt'] }
            });

            if (wishLists.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'İstek listeniz bulunamadı'
                });
            }

            return res.status(200).json({
                success: true,
                data: wishLists
            });
        } catch (error) {
            console.error(`getWishListByUserId error:`, error)
            next(error);
        }
    },
    async createWishList(req, res, next) {
        try {
            const { productId } = req.body;
            const userId = req.user.id;

            if (!productId) {
                return res.status(400).json({
                    success: false,
                    error: 'Ürün Seçmek Zorunludur'
                });
            }

            const isExist = await db.WishList.findOne({
                where: {
                    userId,
                    productId
                }
            });

            if (isExist) {
                return res.status(400).json({
                    success: false,
                    error: 'Bu ürün zaten istek listenizde mevcut'
                });
            }

            const wishList = await db.WishList.create(
                { productId, userId }
            );

            return res.status(201).json({
                success: true,
                data: wishList
            });
        } catch (error) {
            console.error(`createWishList error:`, error)
            next(error);
        }
    },
    async deleteWishList(req, res, next) {
        try {
            const userId = req.user.id;
            const productId = req.params.id;

            const theProduct = await db.WishList.findAll({
                where: {
                    userId,
                    productId
                }
            })

            if (!theProduct || theProduct.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'İstek listenizde bu ürün bulunamadı'
                });
            }

            await db.WishList.destroy({
                where: {
                    userId,
                    productId
                }
            });

            return res.status(200).json({
                success: true,
                message: "Ürün istek listenizden kaldırıldı"
            });

        } catch (error) {
            console.error(`deleteWishList error:`, error)
            next(error);
        }
    }
};