const db = require('../models');

module.exports = {
    // Tüm adresleri getir
    async getAddresses(req, res, next) {
        try {
            const addresses = await db.Address.findAll({
                where: { userId: req.user.id }
            });

            if (!addresses || addresses.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Adres bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: addresses
            })
        } catch (error) {
            console.error(`getAddresses Error ===> ${error}`);
            next(error);
        }
    },
    // Kullanıcının adreslerini getir
    async getUserAddresses(req, res, next) {
        try {
            const userId = req.user.id;
            const addresses = await db.Address.findAll({
                where: { userId }
            });

            if (!addresses || addresses.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Adres bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: addresses
            });
        } catch (error) {
            console.error(`getUserAddresses Error ===> ${error}`);
            next(error);
        }
    },
    // Kullanıcıya yeni adres ekle
    async addAddress(req, res, next) {
        // Veritabanı tutarlılığı için Transaction başlatıyoruz
        const t = await db.sequelize.transaction();
        try {
            const userId = req.user.id;
            const { title, address_text, city, country, district, postal_code, is_default } = req.body;

            if (!title || !address_text || !city || !country || !district || !postal_code) {
                await t.rollback();
                return res.status(400).json({
                    success: false,
                    message: "Tüm alanlar doldurulmalıdır"
                });
            }

            // 1. Kullanıcının daha önce kayıtlı adresi var mı sayalım
            const addressCount = await db.Address.count({
                where: { userId },
                transaction: t
            });

            // 2. Eğer ilk adresiyse direkt true yapalım, değilse kullanıcının gönderdiği değere bakalım
            const finalIsDefault = addressCount === 0 ? true : (is_default || false);

            // 3. Eğer yeni eklenecek adres varsayılan (true) olacaksa, 
            // kullanıcının eskiden true olan diğer tüm adreslerini false yapalım
            if (finalIsDefault) {
                await db.Address.update(
                    { is_default: false },
                    {
                        where: { userId, is_default: true },
                        transaction: t
                    }
                );
            }

            // 4. Yeni adresi veritabanına basalım
            await db.Address.create({
                userId,
                title,
                address_text,
                city,
                country,
                district,
                postal_code,
                is_default: finalIsDefault
            }, { transaction: t });

            // Her şey yolunda gittiyse transaction'ı onaylıyoruz
            await t.commit();

            return res.status(201).json({
                success: true,
                message: "Adres başarıyla eklendi",
            });

        } catch (error) {
            // Hata durumunda yapılan değişiklikleri geri alıyoruz (Rollback)
            await t.rollback();
            console.error(`addAddress Error ===> ${error}`);
            next(error);
        }
    },
    // Kullanıcının adresini güncelle
    async updateAddress(req, res, next) {
        const t = await db.sequelize.transaction();
        try {
            const userId = req.user.id;
            const addressId = req.params.id;
            const { title, address_text, city, country, district, postal_code, is_default } = req.body;

            const address = await db.Address.findOne({
                where: { id: addressId, userId },
                transaction: t
            });

            if (!address) {
                await t.rollback();
                return res.status(404).json({
                    success: false,
                    message: "Adres bulunamadı"
                });
            }

            if (is_default) {
                await db.Address.update(
                    { is_default: false },
                    {
                        where: { userId, is_default: true },
                        transaction: t
                    }
                );
            }

            await address.update({
                title,
                address_text,
                city,
                country,
                district,
                postal_code,
                is_default
            }, { transaction: t });

            await t.commit();
            return res.status(200).json({
                success: true,
                message: "Adres başarıyla güncellendi"
            });
        } catch (error) {
            await t.rollback();
            console.error(`updateAddress Error ===> ${error}`);
            next(error);
        }
    },
    // Kullanıcının adreslerini sil
    async deleteAddress(req, res, next) {
        const t = await db.sequelize.transaction();
        try {
            const userId = req.user.id;
            const addressId = req.params.id;

            const address = await db.Address.findOne({
                where: { id: addressId, userId },
                transaction: t
            });

            if (!address) {
                await t.rollback();
                return res.status(404).json({
                    success: false,
                    message: "Adres bulunamadı"
                });
            }

            await address.destroy({ transaction: t });

            const usersAdress = await db.Address.findAll({
                where: { userId },
                transaction: t
            });

            if (usersAdress.length > 0) {
                usersAdress[0].is_default = true;
                await usersAdress[0].save({ transaction: t });
            }

            await t.commit();

            return res.status(200).json({
                success: true,
                message: "Adres başarıyla silindi"
            });
        } catch (error) {
            await t.rollback();
            console.error(`deleteAddress Error ===> ${error}`);
            next(error);
        }
    },

    // Kullanıcının varsayılan adresini getir
    async getDefaultAddress(req, res, next) {
        try {
            const userId = req.user.id;
            const address = await db.Address.findOne({
                where: { userId, is_default: true }
            });

            if (!address) {
                return res.status(404).json({
                    success: false,
                    message: "Varsayılan adres bulunamadı"
                });
            }

            return res.status(200).json({
                success: true,
                data: address
            });
        } catch (error) {
            console.error(`getDefaultAddress Error ===> ${error}`);
            next(error);
        }
    },
    // Kullanıcının varsayılan adresini güncelle
    async updateDefaultAddress(req, res, next) {
        const t = await db.sequelize.transaction();
        try {
            const userId = req.user.id;
            const addressId = req.params.id;

            const address = await db.Address.findOne({
                where: { id: addressId, userId },
                transaction: t
            });

            if (!address) {
                await t.rollback();
                return res.status(404).json({
                    success: false,
                    message: "Adres bulunamadı"
                });
            }

            // Tüm adreslerin is_default alanını false yap
            await db.Address.update(
                { is_default: false },
                { where: { userId }, transaction: t }
            );

            // Seçilen adresi varsayılan yap
            await address.update({ is_default: true }, { transaction: t });
            await t.commit();

            return res.status(200).json({
                success: true,
                message: "Varsayılan adres başarıyla güncellendi"
            });
        } catch (error) {
            await t.rollback();
            console.error(`updateDefaultAddress Error ===> ${error}`);
            next(error);
        }
    }

}