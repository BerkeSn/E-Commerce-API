const db = require('../models');
const orderService = require('../service/orderService');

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
        try {
            const userId = req.user.id;
            const { addressId } = req.body;

            const order = await orderService.createOrder(userId, addressId);

            return res.status(201).json({
                success: true,
                message: "Sipariş başarıyla oluşturuldu",
                data: order
            });

        } catch (error) {
            console.error(`createOrder Controller Error ===>`, error);

            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    success: false,
                    message: error.message
                });
            }

            next(error);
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
                    {
                        model: db.OrderItem,
                        as: 'orderItems',
                        include: [
                            { model: db.Product, as: 'productDetails' }
                        ]
                    },
                    {
                        model: db.User,
                        as: 'user'
                    },
                    {
                        model: db.OrderStatus,
                        as: 'orderStatus'
                    }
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
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const order = await orderService.cancelOrder(userId, id);

            return res.status(200).json({
                success: true,
                message: 'Sipariş başarıyla iptal edildi ve stoklar güncellendi',
                data: order
            });

        } catch (error) {
            console.error(`cancelOrder Controller Error ===>`, error);

            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    success: false,
                    message: error.message
                });
            }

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
        try {
            const orderItemId = req.params.id;
            const sellerId = req.user.id;

            await orderService.cancelSale(sellerId, orderItemId);

            return res.status(200).json({
                success: true,
                message: 'Satış başarıyla iptal edildi, ürün stoğu depoya iade edildi ve sipariş tutarı güncellendi'
            });

        } catch (error) {
            console.error(`cancelSale Controller Error ===>`, error);

            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    success: false,
                    message: error.message
                });
            }

            next(error);
        }
    },

    // Satıcının siparişlerini ürün bazında listeleme
    async getSalesByProduct(req, res, next) {
        try {
            const sellerId = req.user.id;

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