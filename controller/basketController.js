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

            if (!productId || !quantity || quantity <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Ürün ID ve geçerli bir miktar gereklidir"
                });
            }

            // 1. Ürünü ve güncel stoğunu kontrol et
            const product = await db.Product.findByPk(productId);
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Ürün bulunamadı"
                });
            }

            let basket = await db.Basket.findOne({ where: { userId } });
            if (!basket) {
                basket = await db.Basket.create({ userId });
            }

            // 2. Ürün daha önce sepete eklenmiş mi bakıyoruz
            const existingBasketItem = await db.BasketItem.findOne({
                where: { basketId: basket.id, productId }
            });

            // Sepette zaten varsa mevcut miktar ile eklenmek istenen miktarı topluyoruz
            const currentQuantityInBasket = existingBasketItem ? existingBasketItem.quantity : 0;
            const requestedTotalQuantity = currentQuantityInBasket + quantity;

            // 3. Stok kontrolü
            if (product.stock < requestedTotalQuantity) {
                return res.status(400).json({
                    success: false,
                    message: `Yetersiz stok. Sepetinizde bu üründen ${currentQuantityInBasket} adet var. Eklemek istediğinizle birlikte toplam ${requestedTotalQuantity} adet oluyor ancak stokta sadece ${product.stock} adet var.`
                });
            }

            if (existingBasketItem) {
                existingBasketItem.quantity = requestedTotalQuantity;
                await existingBasketItem.save();
                return res.status(200).json({
                    success: true,
                    message: "Sepetteki ürün miktarı güncellendi",
                    data: existingBasketItem
                });
            }

            const basketItem = await db.BasketItem.create({
                basketId: basket.id,
                productId,
                quantity
            });

            return res.status(201).json({
                success: true,
                message: "Ürün sepete eklendi",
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