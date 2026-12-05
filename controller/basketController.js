const db = require('../models');

module.exports = {
    // Kullanıcının sepetini getir
    async getBasketByUser(req, res, next) {
        try {
            const userId = req.user.id;

            const basket = await db.Basket.findOne({
                where: { userId },
                include: [
                    {
                        model: db.BasketItem,
                        as: 'items',
                        include: [
                            {
                                model: db.Product,
                                as: 'product',
                                attributes: ['name', 'price']
                            }
                        ]
                    }
                ]
            });

            if (!basket) {
                return res.status(404).json({
                    success: false,
                    message: 'Sepet bulunamadı'
                });
            }

            res.status(200).json({
                success: true,
                data: basket
            });

        } catch (error) {
            console.error(`getBasketByUser error:`, error);
            next(error);
        }
    },
    // Sepete ürün ekle
    async addItemToBasket(req, res, next) {
        try {
            const userId = req.user.id;
            const { productId, quantity } = req.body;

            let basket = await db.Basket.findOne({ where: { userId } });
            if (!basket) {
                basket = await db.Basket.create({ userId });
            }

            const existingBasketItem = await db.BasketItem.findOne({
                where: { basketId: basket.id, productId }
            });
            if (existingBasketItem) {
                existingBasketItem.quantity += quantity;
                await existingBasketItem.save();
                return res.status(200).json({
                    success: true,
                    data: existingBasketItem
                });
            }

            const basketItem = await db.BasketItem.create({
                basketId: basket.id,
                productId,
                quantity
            });

            res.status(201).json({
                success: true,
                data: basketItem
            });

        } catch (error) {
            console.error(`addItemToBasket error:`, error);
            next(error);
        }
    },
    // Sepetten ürün çıkar
    async removeItemFromBasket(req, res, next) {
        try {
            const userId = req.user.id;
            const { productId } = req.body;

            const basket = await db.Basket.findOne({ where: { userId } });
            if (!basket) {
                return res.status(404).json({
                    success: false,
                    message: 'Sepet bulunamadı'
                });
            }

            const basketItem = await db.BasketItem.findOne({
                where: { basketId: basket.id, productId }
            });
            if (!basketItem) {
                return res.status(404).json({
                    success: false,
                    message: 'Ürün sepetinizde bulunamadı'
                });
            }

            await basketItem.destroy();

            res.status(200).json({
                success: true,
                message: 'Ürün sepetten kaldırıldı'
            });

        } catch (error) {
            console.error(`removeItemFromBasket error:`, error);
            next(error);
        }
    },
    // Sepeti temizle
    async clearBasket(req, res, next) {
        try {
            const userId = req.user.id;

            const basket = await db.Basket.findOne({
                where: { userId }
            });

            if (!basket) {
                return res.status(404).json({
                    success: false,
                    message: 'Sepet bulunamadı'
                });
            }

            await db.BasketItem.destroy({ where: { basketId: basket.id } });

            res.status(200).json({
                success: true,
                message: 'Sepet temizlendi'
            });

        } catch (error) {
            console.error(`clearBasket error:`, error);
            next(error);
        }
    },
    // Sepetteki ürün adedini güncelle
    async updateItemQuantity(req, res, next) {
        try {
            const userId = req.user.id;
            const { productId, quantity } = req.body;

            const basket = await db.Basket.findOne({ where: { userId } });
            if (!basket) {
                return res.status(404).json({
                    success: false,
                    message: 'Sepet bulunamadı'
                });
            }

            const basketItem = await db.BasketItem.findOne({
                where: { basketId: basket.id, productId }
            });
            if (!basketItem) {
                return res.status(404).json({
                    success: false,
                    message: 'Ürün sepetinizde bulunamadı'
                });
            }

            basketItem.quantity = quantity;
            await basketItem.save();

            res.status(200).json({
                success: true,
                data: basketItem
            });

        } catch (error) {
            console.error(`updateItemQuantity error:`, error);
            next(error);
        }
    }
}