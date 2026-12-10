const paymentService = require('../service/paymentService');
const db = require('../models');

module.exports = {
    // Ödeme işlemini yapar 
    async makePayment(req, res, next) {
        try {

            // Order'ı body'den almamalıyız onu düzelteceğim.

            const userId = req.user.id;
            const { orderId, cardNumber, cardHolder, expiryDate, cvv } = req.body;

            if (!orderId || !cardNumber || !cardHolder || !expiryDate || !cvv) {
                return res.status(400).json({
                    success: false,
                    message: "Tüm ödeme ve kart bilgilerini eksiksiz doldurunuz"
                });
            }

            if (cvv.length !== 3) {
                return res.status(400).json({
                    success: false,
                    message: "CVV 3 haneli olmalıdır"
                });
            }

            if (cardNumber.length !== 16) {
                return res.status(400).json({
                    success: false,
                    message: "Kart numarası 16 haneli olmalıdır"
                });
            }

            // Geçerlilik tarihi kontrolü

            const payment = await paymentService.processPayment(userId, orderId, {
                cardNumber,
                cardHolder,
                expiryDate,
                cvv
            });

            return res.status(200).json({
                success: true,
                message: "Ödeme başarıyla gerçekleştirildi",
                data: payment
            });

        } catch (error) {
            console.error(`makePayment Controller Error ===>`, error);

            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    success: false,
                    message: error.message
                });
            }

            next(error);
        }
    },
    // Müşteriye ait ödemeleri getir
    async getPayments(req, res, next) {
        try {
            const userId = req.user.id;

            const payments = await db.Payment.findAll({
                where: { userId },
                order: [['createdAt', 'DESC']],
                include: [{
                    model: db.Order,
                    as: 'order',
                    attributes: ['id', 'totalAmount'],
                    include: [
                        {
                            model: db.OrderStatus,
                            as: 'orderStatus',
                            attributes: ['id', 'name']
                        },
                        {
                            model: db.OrderItem,
                            as: 'orderItems',
                            attributes: ['id', 'productId', 'quantity', 'price']
                        }
                    ]
                }]
            });

            if (payments.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Kullanıcıya ait ödeme bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: payments
            });
        } catch (error) {
            console.error(`getPayments Controller Error ===>`, error);
            next(error);
        }
    },
    // Belirli bir ödemeyi getir (paymentId ile)
    async getPaymentById(req, res, next) {
        try {
            const userId = req.user.id;
            const { paymentId } = req.params;

            const payment = await db.Payment.findOne({
                where: { id: paymentId, userId }
            });

            if (!payment) {
                return res.status(404).json({
                    success: false,
                    message: "Ödeme bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: payment
            });
        } catch (error) {
            console.error(`getPaymentById Controller Error ===>`, error);
            next(error);
        }
    },
    // Satıcının sattığı ürünlere ait ödemeleri getir
    async getSellerPayments(req, res, next) {
        try {
            const sellerId = req.user.id;

            // Satıcının ürünlerini içeren orderItem'lar üzerinden ilişkili siparişleri ve ödemeleri buluyoruz
            const orderItems = await db.OrderItem.findAll({
                where: { sellerId },
                include: [{
                    model: db.Order,
                    as: 'order', // Veya ilişkine göre 'parentOrder'
                    attributes: ['id', 'totalAmount'],
                    include: [{
                        model: db.Payment,
                        as: 'payment' // Order modelinin Payment ile ilişkisi varsa
                    }]
                }]
            });

            if (orderItems.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Satışınıza ait ödeme bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: orderItems
            });
        } catch (error) {
            console.error(`getSellerPayments Controller Error ===>`, error);
            next(error);
        }
    },
    // Satıcıya ait belirli bir ödemeyi getir
    async getSellerPaymentById(req, res, next) {
        try {
            const sellerId = req.user.id;
            const { paymentId } = req.params;

            // 1. Önce ödemeyi ve bağlı olduğu siparişi çekelim
            const payment = await db.Payment.findOne({
                where: { id: paymentId },
                include: [{
                    model: db.Order,
                    as: 'order',
                    attributes: ['id', 'totalAmount'],
                    include: [{
                        model: db.OrderItem,
                        as: 'orderItems', // Siparişteki tüm ürünler
                        where: { sellerId }, // Sadece bu satıcıya ait ürün var mı kontrolü
                        attributes: ['id', 'productId', 'quantity', 'price', 'sellerId']
                    }]
                }]
            });

            // 2. Eğer ödeme yoksa veya bu ödemenin içinde bu satıcının tek bir ürünü bile geçmiyorsa reddet
            if (!payment || !payment.order || !payment.order.orderItems || payment.order.orderItems.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Bu ödemeye ait size ait bir satış bulunamadı veya yetkiniz yok"
                });
            }

            return res.status(200).json({
                success: true,
                data: payment
            });
        } catch (error) {
            console.error(`getSellerPaymentById Controller Error ===>`, error);
            next(error);
        }
    }

};
