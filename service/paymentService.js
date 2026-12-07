const db = require('../models');
const { v4: uuidv7 } = require('uuid');

module.exports = {
    async processPayment(userId, orderId, paymentDetails) {
        const t = await db.sequelize.transaction();
        try {
            // 1. Siparişi ve kullanıcıya ait mi kontrol et
            const order = await db.Order.findOne({
                where: { id: orderId, userId },
                transaction: t
            });

            if (!order) {
                await t.rollback();
                const err = new Error("Sipariş bulunamadı veya bu siparişe yetkiniz yok");
                err.statusCode = 404;
                throw err;
            }

            const existingPayment = await db.Payment.findOne({
                where: { orderId, status: 'SUCCESS' },
                transaction: t
            });

            if (existingPayment) {
                await t.rollback();
                const err = new Error("Bu sipariş için zaten başarılı bir ödeme gerçekleştirilmiş");
                err.statusCode = 400;
                throw err;
            }

            // 3. Mock Ödeme Gateway Simülasyonu (%90 Başarılı, %10 Başarısız)
            // Gerçek projede buraya İyzico / Stripe API istekleri gelecek.
            const isMockSuccess = Math.random() < 0.9;

            const paymentStatus = isMockSuccess ? 'SUCCESS' : 'FAILED';
            const transactionId = isMockSuccess ? `MOCK-TX-${uuidv7().substring(0, 8).toUpperCase()}` : null;

            // 4. Payment tablosuna kaydı at
            const payment = await db.Payment.create({
                userId,
                orderId,
                amount: order.totalAmount,
                provider: 'MockPayment',
                status: paymentStatus,
                transactionId
            }, { transaction: t });

            if (!isMockSuccess) {
                await t.rollback();
                const err = new Error("Ödeme işlemi başarısız oldu. Lütfen kart bilgilerinizi kontrol edin.");
                err.statusCode = 400;
                throw err;
            }

            // 5. Ödeme başarılıysa sipariş statüsünü güncelle (Örn: 'Paid' veya 'Processing')
            const paidStatus = await db.OrderStatus.findOne({
                where: { name: 'Processing' }, // Veya projenizdeki ödenmiş/onaylanmış statü adı
                transaction: t
            });

            if (paidStatus) {
                order.statusId = paidStatus.id;
                await order.save({ transaction: t });
            }

            await t.commit();
            return payment;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    }
};