const db = require('../models');

module.exports = {
    async createOrder(userId, addressId) {
        const t = await db.sequelize.transaction();
        try {
            if (!addressId) {
                const err = new Error("Adres ID zorunludur");
                err.statusCode = 400;
                throw err;
            }

            const initialStatus = await db.OrderStatus.findOne({
                where: { name: 'Pending' },
                transaction: t
            });

            if (!initialStatus) {
                const err = new Error("Sistemde başlangıç sipariş statüsü (Pending) tanımlı değil");
                err.statusCode = 500;
                throw err;
            }

            const address = await db.Address.findOne({
                where: { id: addressId, userId },
                transaction: t
            });

            if (!address) {
                const err = new Error("Adres bulunamadı");
                err.statusCode = 404;
                throw err;
            }

            const basket = await db.Basket.findOne({
                where: { userId },
                include: [{
                    model: db.BasketItem,
                    as: 'items',
                    include: [{
                        model: db.Product,
                        as: 'product'
                    }]
                }],
                transaction: t
            });

            if (!basket || !basket.items || basket.items.length === 0) {
                const err = new Error("Sepetinizde ürün bulunmamaktadır");
                err.statusCode = 400;
                throw err;
            }

            let calculatedTotalAmount = 0;
            for (const item of basket.items) {
                const product = item.product;

                if (product.stock < item.quantity) {
                    const err = new Error(`"${product.name}" ürünü için yeterli stok yok. Kalan stok: ${product.stock}`);
                    err.statusCode = 400;
                    throw err;
                }

                calculatedTotalAmount += Number(product.price) * item.quantity;
            }

            const order = await db.Order.create({
                userId,
                addressId,
                statusId: initialStatus.id,
                totalAmount: calculatedTotalAmount,
                shippingAddressTitle: address.title,
                shippingAddressText: address.address_text,
                shippingCity: address.city,
                shippingDistrict: address.district,
                shippingPostalCode: address.postal_code,
                shippingCountry: address.country
            }, { transaction: t });

            for (const item of basket.items) {
                const product = item.product;

                await db.OrderItem.create({
                    orderId: order.id,
                    productId: product.id,
                    sellerId: product.userId,
                    quantity: item.quantity,
                    unitPrice: product.price
                }, { transaction: t });

                product.stock -= item.quantity;
                await product.save({ transaction: t });
            }

            await db.BasketItem.destroy({
                where: { basketId: basket.id },
                transaction: t
            });

            await t.commit();
            return order;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    },
    async cancelOrder(userId, orderId) {
        const t = await db.sequelize.transaction();
        try {
            const order = await db.Order.findOne({
                where: { id: orderId, userId },
                include: [
                    {
                        model: db.OrderItem,
                        as: 'orderItems'
                    }
                ],
                transaction: t
            });

            if (!order) {
                await t.rollback();
                const err = new Error('Sipariş bulunamadı veya bu siparişe yetkiniz yok');
                err.statusCode = 404;
                throw err;
            }

            const cancelledStatus = await db.OrderStatus.findOne({
                where: { name: 'Cancelled' },
                transaction: t
            });

            if (!cancelledStatus) {
                await t.rollback();
                const err = new Error('Cancelled statüsü sistemde tanımlı değil');
                err.statusCode = 400;
                throw err;
            }

            // 1. Sipariş statüsünü "Cancelled" olarak güncelle
            order.statusId = cancelledStatus.id;
            await order.save({ transaction: t });

            // 2. KRİTİK ADIM: İptal edilen sipòrişteki ürünleri tekrar depoya (stoğa) geri ekle!
            if (order.orderItems && order.orderItems.length > 0) {
                for (const item of order.orderItems) {
                    const product = await db.Product.findByPk(item.productId, { transaction: t });
                    if (product) {
                        product.stock += item.quantity; // Satın alınan adedi stoğa geri veriyoruz
                        await product.save({ transaction: t });
                    }
                }
            }

            await t.commit();
            return order;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    },
    async cancelSale(sellerId, orderItemId) {
        const t = await db.sequelize.transaction();
        try {
            const orderItem = await db.OrderItem.findOne({
                where: { id: orderItemId, sellerId },
                include: [
                    { model: db.Product, as: 'productDetails' },
                    { model: db.Order, as: 'parentOrder' }
                ],
                transaction: t
            });

            if (!orderItem) {
                await t.rollback();
                const err = new Error('Satış kalemi bulunamadı veya bu satışa yetkiniz yok');
                err.statusCode = 404;
                throw err;
            }

            // 1. Ürünün stoğunu tekrar depoya geri yükle
            const product = orderItem.productDetails;
            if (product) {
                product.stock += orderItem.quantity;
                await product.save({ transaction: t });
            }

            // 2. Ana siparişin toplam tutarından (totalAmount) bu kalemin tutarını düş
            const order = orderItem.parentOrder;
            if (order) {
                const itemTotal = Number(orderItem.unitPrice) * orderItem.quantity;
                order.totalAmount = Number(order.totalAmount) - itemTotal;
                if (order.totalAmount < 0) order.totalAmount = 0;
                await order.save({ transaction: t });
            }

            // 3. Satış kalemini sistemden kaldır
            await orderItem.destroy({ transaction: t });

            await t.commit();
            return true;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    }
}