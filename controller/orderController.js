const db = require('../models');

module.exports = {
    // Order Status Oluşturma
    async createOrderStatus(req, res, next) {
        try {
            const { name } = req.body;
            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: "İsim zorunlu"
                });
            }

            const orderStatus = await db.OrderStatus.create({ name });
            return res.status(201).json({
                success: true,
                data: orderStatus
            });

        } catch (error) {
            console.error(`createOrderStatus error:`, error)
            next(error)
        }
    },

    // Order Status Güncelleme
    async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { name } = req.body;
            if (!id || !name) {
                return res.status(400).json({
                    success: false,
                    message: "ID ve isim zorunlu"
                });
            }

            const orderStatus = await db.OrderStatus.findByPk(id);
            if (!orderStatus) {
                return res.status(404).json({
                    success: false,
                    message: "Order status bulunamadı"
                });
            }

            orderStatus.name = name;
            await orderStatus.save();
            return res.status(200).json({
                success: true,
                data: orderStatus
            });
        } catch (error) {
            console.error(`updateStatus error:`, error)
            next(error)
        }
    },

    // Order Status Silme
    async deleteOrderStatus(req, res, next) {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({
                    success: false,
                    message: "ID zorunlu"
                });
            }

            const orderStatus = await db.OrderStatus.findByPk(id);
            if (!orderStatus) {
                return res.status(404).json({
                    success: false,
                    message: "Order status bulunamadı"
                });
            }

            await orderStatus.destroy();
            return res.status(200).json({
                success: true,
                message: "Order status silindi"
            });
        } catch (error) {
            console.error(`deleteOrderStatus error:`, error)
            next(error)
        }
    },

    // Order Status Listeleme
    async listOrderStatus(req, res, next) {
        try {
            const orderStatuses = await db.OrderStatus.findAll();
            return res.status(200).json({
                success: true,
                data: orderStatuses
            });
        } catch (error) {
            console.error(`listOrderStatus error:`, error)
            next(error)
        }
    },

    // Order by User listeleme
    async listOrdersByUser(req, res, next) {
        try {
            const { userId } = req.params;
            if (!userId) {
                return res.status(400).json({
                    success: false,
                    message: "User ID zorunlu"
                });
            }

            const orders = await db.Order.findAll({
                where: { userId }
            });
            return res.status(200).json({
                success: true,
                data: orders
            });
        } catch (error) {
            console.error(`listOrdersByUser error:`, error)
            next(error)
        }
    },

    // Kullanıcının kendi order'larını listeleme
    async listOrdersByCurrentUser(req, res, next) {
        try {
            const userId = req.user.id;
            const orders = await db.Order.findAll({
                where: { userId }
            });

            if (!orders || orders.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Sipariş bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: orders
            });
        } catch (error) {
            console.error(`listOrdersByCurrentUser error:`, error)
            next(error)
        }
    },

    // Order oluşturma
    async createOrder(req, res, next) {
        const t = await db.sequelize.transaction();
        try {
            const { addressId, statusId } = req.body;
            const userId = req.user.id;

            if (!addressId || !statusId) {
                await t.rollback();
                return res.status(400).json({
                    success: false,
                    message: "Tüm alanlar zorunludur"
                });
            }

            const address = await db.Address.findOne({
                where: {
                    id: addressId,
                    userId: userId
                },
                transaction: t
            });

            if (!address) {
                await t.rollback();
                return res.status(404).json({
                    success: false,
                    message: "Adres bulunamadı"
                });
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
            })

            if (!basket || !basket.items || basket.items.length === 0) {
                await t.rollback();
                return res.status(400).json({
                    success: false,
                    message: "Sepetinizde ürün bulunmamaktadır"
                });
            }

            let calculatedTotalAmount = 0;
            for (const item of basket.items) {
                const product = item.product;

                // Stok kontrolü (Opsiyonel ama e-ticaret için şart)
                if (product.stock < item.quantity) {
                    await t.rollback();
                    return res.status(400).json({
                        success: false,
                        message: `"${product.name}" ürünü için yeterli stok yok. Kalan stok: ${product.stock}`
                    });
                }

                calculatedTotalAmount += Number(product.price) * item.quantity;
            }

            const shippingAddressTitle = address.title;
            const shippingAddressText = address.address_text;
            const shippingCity = address.city;
            const shippingDistrict = address.district;
            const shippingPostalCode = address.postalCode;
            const shippingCountry = address.country;


            const order = await db.Order.create({
                userId,
                addressId,
                statusId,
                totalAmount: calculatedTotalAmount,
                shippingAddressTitle,
                shippingAddressText,
                shippingCity,
                shippingDistrict,
                shippingPostalCode,
                shippingCountry
            }, { transaction: t });

            for (const item of basket.items) {
                const product = item.product;

                // OrderItem kaydı at (Multi-vendor için sellerId de eklemiştik)
                await db.OrderItem.create({
                    orderId: order.id,
                    productId: product.id,
                    sellerId: product.userId, // Ürünün sahibi olan satıcı ID'si
                    quantity: item.quantity,
                    unitPrice: product.price
                }, { transaction: t });

                // Ürün stok miktarını düş
                product.stock -= item.quantity;
                await product.save({ transaction: t });
            }

            await db.BasketItem.destroy({
                where: { basketId: basket.id },
                transaction: t
            });

            await t.commit();
            return res.status(201).json({
                success: true,
                data: order
            });
        } catch (error) {
            await t.rollback();
            console.error(`createOrder error:`, error)
            next(error)
        }
    },

    // Id'ye göre kullanıcının orderını getirme
    async getOrderById(req, res, next) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const order = await db.Order.findOne({
                where: { id, userId },
                include: [
                    { model: db.OrderItem, include: [db.Product] },
                    { model: db.User },
                    { model: db.OrderStatus }
                ]
            });

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: 'Order not found'
                });
            }
            return res.status(200).json({
                success: true,
                data: order
            });
        } catch (error) {
            console.error(`getOrderById error:`, error);
            next(error);
        }
    },

    // Customer order iptali 
    async cancelOrder(req, res, next) {
        const t = await db.sequelize.transaction();
        try {
            const { id } = req.params;
            const userId = req.user.id;

            // Siparişi, kalemleriyle (orderItems) birlikte transaction içinde çekiyoruz
            const order = await db.Order.findOne({
                where: { id, userId },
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
                return res.status(404).json({
                    success: false,
                    message: 'Sipariş bulunamadı veya bu siparişe yetkiniz yok'
                });
            }

            // İsteğe bağlı ama profesyonel kural: Eğer sipariş zaten kargoya verildiyse iptal edilemez!
            // (Bunu statü kontrolüyle yapabilirsin, şimdilik temel iptal mantığına odaklanıyoruz)

            const cancelledStatus = await db.OrderStatus.findOne({
                where: { name: 'Cancelled' },
                transaction: t
            });

            if (!cancelledStatus) {
                await t.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Cancelled statüsü sistemde tanımlı değil'
                });
            }

            // 1. Sipariş statüsünü "Cancelled" olarak güncelle (statusId kullanılmalı!)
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

            return res.status(200).json({
                success: true,
                message: 'Sipariş başarıyla iptal edildi ve stoklar güncellendi',
                data: order
            });

        } catch (error) {
            await t.rollback();
            console.error(`cancelOrder error:`, error);
            next(error);
        }
    },

    // Kullanıcının kendi siparişlerini order Status'a göre listeleme
    async listOrdersByStatus(req, res, next) {
        try {
            const userId = req.user.id;
            const { status } = req.query; // Örn: /api/orders/by-status?status=Pending

            if (!status) {
                return res.status(400).json({ success: false, message: 'Statü parametresi gereklidir' });
            }

            const orderStatus = await db.OrderStatus.findOne({ where: { name: status } });
            if (!orderStatus) {
                return res.status(400).json({ success: false, message: 'Belirtilen statü bulunamadı' });
            }

            const orders = await db.Order.findAll({
                where: {
                    userId,
                    statusId: orderStatus.id
                },
                include: [{
                    model: db.OrderItem,
                    as: 'orderItems', // Modelde tanımladığımız alias
                    include: [{
                        model: db.Product,
                        as: 'productDetails',
                        attributes: ['name', 'image_url']
                    }]
                }]
            });

            return res.status(200).json({
                success: true,
                data: orders
            });

        } catch (error) {
            console.error(`listOrdersByStatus error:`, error);
            next(error);
        }
    },

    // Satıcının kendi siparişlerini order Status'a göre listeleme
    async listSellerOrdersByStatus(req, res, next) {
        try {
            const sellerId = req.user.id;
            const { status } = req.query; // Örn: /api/seller/orders/by-status?status=Preparing

            if (!status) {
                return res.status(400).json({ success: false, message: 'Statü parametresi gereklidir' });
            }

            const orderStatus = await db.OrderStatus.findOne({ where: { name: status } });
            if (!orderStatus) {
                return res.status(400).json({ success: false, message: 'Belirtilen statü bulunamadı' });
            }

            // Satıcı kendi ürünlerinin geçtiği siparişleri OrderItem tablosundan bulur
            const sellerOrderItems = await db.OrderItem.findAll({
                where: { sellerId },
                include: [
                    {
                        model: db.Order,
                        as: 'parentOrder',
                        where: { statusId: orderStatus.id }, // Ana siparişin statüsü bu olmalı!
                        include: [
                            {
                                model: db.Address,
                                as: 'shippingAddress'
                            },
                            {
                                model: db.User,
                                as: 'user',
                                attributes: ['name', 'email']
                            }
                        ]
                    },
                    {
                        model: db.Product,
                        as: 'productDetails',
                        attributes: ['name', 'price', 'image_url']
                    }
                ]
            });

            return res.status(200).json({
                success: true,
                data: sellerOrderItems
            });

        } catch (error) {
            console.error(`listSellerOrdersByStatus error:`, error);
            next(error);
        }
    },

    // order's orderStatus update
    async updateOrderStatus(req, res, next) {
        try {
            const { id } = req.params; // Sipariş ID'si
            const { statusName } = req.body; // Yeni statü adı (Örn: "Shipped" veya "Delivered")

            if (!statusName) {
                return res.status(400).json({
                    success: false,
                    message: 'Yeni statü adı gereklidir'
                });
            }

            // 1. Verilmek istenen yeni statü sistemde var mı kontrol et
            const newStatus = await db.OrderStatus.findOne({ where: { name: statusName } });
            if (!newStatus) {
                return res.status(400).json({
                    success: false,
                    message: 'Belirtilen statü sistemde tanımlı değil'
                });
            }

            // 2. Siparişi bul
            const order = await db.Order.findByPk(id);
            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: 'Sipariş bulunamadı'
                });
            }

            // 3. Statüyü güncelle
            order.statusId = newStatus.id;
            await order.save();

            return res.status(200).json({
                success: true,
                message: 'Sipariş statüsü başarıyla güncellendi',
                data: order
            });

        } catch (error) {
            console.error(`updateOrderStatus error:`, error);
            next(error);
        }
    },

    // Satıcının order listeleme
    async getAllSales(req, res, next) {
        try {
            const sellerId = req.user.id;

            const sales = await db.OrderItem.findAll({
                where: { sellerId },
                include: [
                    {
                        model: db.Order,
                        as: 'parentOrder', // Order modelindeki ilişki alias'ı
                        include: [
                            {
                                model: db.OrderStatus,
                                as: 'orderStatus' // Siparişin güncel durumu (Beklemede, Kargoda vb.)
                            },
                            {
                                model: db.User,
                                as: 'user',
                                attributes: ['name', 'email'] // Ürünü satın alan müşteri bilgisi
                            }
                        ]
                    },
                    {
                        model: db.Product,
                        as: 'productDetails', // Product modelindeki ilişki alias'ı
                        attributes: ['name', 'image_url']
                    }
                ],
                order: [['createdAt', 'DESC']] // En yeni satış en başta gelsin
            });

            // Satıcının toplam cirosunu (kazancını) hesaplayalım
            let totalEarnings = sales.reduce((sum, item) => {
                return sum + (Number(item.unitPrice) * item.quantity);
            }, 0);

            return res.status(200).json({
                success: true,
                totalSalesCount: sales.length, // Toplam satış / kalem sayısı
                totalEarnings: totalEarnings.toFixed(2), // Toplam ciro
                data: sales
            });

        } catch (error) {
            console.error(`getAllSales error:`, error);
            next(error);
        }
    },

    // Satıcının order'ı iptal etmesi
    async cancelSale(req, res, next) {
        const t = await db.sequelize.transaction();
        try {
            const orderItemId = req.params.id;
            const sellerId = req.user.id;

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
                return res.status(404).json({
                    success: false,
                    message: 'Satış kalemi bulunamadı veya bu satışa yetkiniz yok'
                });
            }

            // 2. Ürünün stoğunu tekrar depoya geri yükle
            const product = orderItem.productDetails;
            if (product) {
                product.stock += orderItem.quantity;
                await product.save({ transaction: t });
            }

            // 3. Ana siparişin toplam tutarından (totalAmount) bu kalemin tutarını düş
            const order = orderItem.parentOrder;
            const itemTotal = Number(orderItem.unitPrice) * orderItem.quantity;

            order.totalAmount = Number(order.totalAmount) - itemTotal;
            if (order.totalAmount < 0) order.totalAmount = 0;
            await order.save({ transaction: t });

            // 4. Satış kalemini sistemden kaldır (veya isCancelled yapabilirsin)
            await orderItem.destroy({ transaction: t });

            await t.commit();

            return res.status(200).json({
                success: true,
                message: 'Satış başarıyla iptal edildi, ürün stoğu depoya iade edildi ve sipariş tutarı güncellendi'
            });

        } catch (error) {
            await t.rollback();
            console.error(`cancelSale error:`, error);
            next(error);
        }
    },

    // Satıcının siparişlerini ürün bazında listeleme
    async getSalesByProduct(req, res, next) {
        try {
            const sellerId = req.user.id; // Giriş yapan satıcının ID'si

            // OrderItem tablosundan bu satıcıya ait ürünleri productId'ye göre gruplayıp özet çıkarıyoruz
            const salesByProduct = await db.OrderItem.findAll({
                where: { sellerId },
                attributes: [
                    'productId',
                    [db.sequelize.fn('SUM', db.sequelize.col('quantity')), 'totalSoldQuantity'],
                    [db.sequelize.fn('SUM', db.sequelize.literal('unitPrice * quantity')), 'totalRevenue']
                ],
                include: [
                    {
                        model: db.Product,
                        as: 'productDetails',
                        attributes: ['name', 'price', 'image_url', 'stock']
                    }
                ],
                group: ['productId', 'productDetails.id'], // Ürüne göre gruplama
                order: [[db.sequelize.fn('SUM', db.sequelize.col('quantity')), 'DESC']] // En çok satan ürün en başta gelsin
            });

            return res.status(200).json({
                success: true,
                message: "Ürün bazlı satış performansları başarıyla getirildi",
                data: salesByProduct
            });

        } catch (error) {
            console.error(`getSalesByProduct error:`, error);
            next(error);
        }
    },

}