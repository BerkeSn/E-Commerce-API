const db = require('../models');

module.exports = {
    // Müşterinin iade talebi
    async createReturn(req, res, next) {
        try {
            const userId = req.user.id;
            const { orderId, orderItemId, reason, returnAmount } = req.body;

            // Kontroller (Bu sipariş gerçekten bu kullanıcıya mı ait? vb.)
            const returnRequest = await db.Return.create({
                userId,
                orderId,
                orderItemId,
                reason,
                returnAmount,
                status: 'PENDING'
            });

            return res.status(201).json({
                success: true,
                message: "İade talebi başarıyla oluşturuldu",
                data: returnRequest
            });
        } catch (error) {
            next(error);
        }
    },
    // Müşterinin tüm iade taleplerini listeleme
    async getReturns(req, res, next) {
        try {
            const userId = req.user.id;
            const returns = await db.Return.findAll({
                where: { userId },
                include: [{ model: db.OrderItem, as: 'orderItem' }]
            });

            return res.status(200).json({ success: true, data: returns });
        } catch (error) {
            next(error);
        }
    },
    // Müşterinin belirli bir iade talebini getirir 
    async getReturnById(req, res, next) {
        try {
            const userId = req.user.id;
            const { returnId } = req.params;

            const returnRequest = await db.Return.findOne({
                where: { id: returnId, userId },
                include: [{ model: db.OrderItem, as: 'orderItem' }]
            });

            if (!returnRequest) {
                return res.status(404).json({ success: false, message: "İade talebi bulunamadı" });
            }

            return res.status(200).json({ success: true, data: returnRequest });
        } catch (error) {
            next(error);
        }
    },

    // Satıcı gelen iade taleplerini listeler
    async getSellerReturns(req, res, next) {
        try {
            const sellerId = req.user.id;

            // Sadece bu satıcının orderItem'larına ait iadeleri çekiyoruz
            const returns = await db.Return.findAll({
                include: [{
                    model: db.OrderItem,
                    as: 'orderItem',
                    where: { sellerId },
                    attributes: ['id', 'productId', 'price', 'quantity']
                }, {
                    model: db.User,
                    as: 'user',
                    attributes: ['id', 'username', 'email']
                }]
            });

            return res.status(200).json({ success: true, data: returns });
        } catch (error) {
            next(error);
        }
    },

    // Satıcı gelen iade taleplerini onaylar veya reddeder
    async updateReturnStatus(req, res, next) {
        try {
            const sellerId = req.user.id;
            const { returnId } = req.params;
            const { status, sellerNote } = req.body; // 'APPROVED' veya 'REJECTED'

            // İadenin bu satıcıya ait olup olmadığını doğrula ve bul
            const returnReq = await db.Return.findOne({
                where: { id: returnId },
                include: [{
                    model: db.OrderItem,
                    as: 'orderItem',
                    where: { sellerId }
                }]
            });

            if (!returnReq) {
                return res.status(404).json({ success: false, message: "İade talebi bulunamadı veya yetkiniz yok" });
            }

            // Statüyü ve notu güncelle
            returnReq.status = status;
            if (sellerNote) returnReq.sellerNote = sellerNote;
            await returnReq.save();

            // Eğer onaylandıysa (APPROVED), buraya stok artırma veya bakiye iade mantığı eklenebilir.

            return res.status(200).json({
                success: true,
                message: `İade talebi ${status} olarak güncellendi`,
                data: returnReq
            });
        } catch (error) {
            next(error);
        }
    }
}