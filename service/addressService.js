const db = require('../models');

module.exports = {
    async addAddress(userId, addressData) {
        const { title, address_text, city, country, district, postal_code, is_default } = addressData;

        if (!title || !address_text || !city || !country || !district || !postal_code) {
            throw new Error("Tüm alanlar doldurulmalıdır"); // Controller yakalayacak
        }

        const t = await db.sequelize.transaction();
        try {
            const addressCount = await db.Address.count({
                where: { userId },
                transaction: t
            });

            const finalIsDefault = addressCount === 0 ? true : (is_default || false);

            if (finalIsDefault) {
                await db.Address.update(
                    { is_default: false },
                    {
                        where: { userId, is_default: true },
                        transaction: t
                    }
                );
            }

            const newAddress = await db.Address.create({
                userId,
                title,
                address_text,
                city,
                country,
                district,
                postal_code,
                is_default: finalIsDefault
            }, { transaction: t });

            await t.commit();
            return newAddress;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    },
    async updateAddress(userId, addressId, addressData) {
        const { title, address_text, city, country, district, postal_code, is_default } = addressData;

        const t = await db.sequelize.transaction();
        try {
            const address = await db.Address.findOne({
                where: { id: addressId, userId },
                transaction: t
            });

            if (!address) {
                await t.rollback();
                throw new Error("Adres bulunamadı");
            }

            // Eğer güncellenen adres varsayılan (true) yapılacaksa, diğer tüm adresleri false yapalım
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
            return address;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    },
    async deleteAddress(userId, addressId) {
        const t = await db.sequelize.transaction();
        try {
            const address = await db.Address.findOne({
                where: { id: addressId, userId },
                transaction: t
            });

            if (!address) {
                await t.rollback();
                throw new Error("Adres bulunamadı");
            }

            await address.destroy({ transaction: t });

            // Eğer kalan adresler varsa, ilkini otomatik varsayılan yapalım
            const remainingAddresses = await db.Address.findAll({
                where: { userId },
                transaction: t
            });

            if (remainingAddresses.length > 0) {
                // Zaten halihazırda varsayılan bir adres var mı kontrol etmekte fayda var
                const hasDefault = remainingAddresses.some(addr => addr.is_default);
                if (!hasDefault) {
                    remainingAddresses[0].is_default = true;
                    await remainingAddresses[0].save({ transaction: t });
                }
            }

            await t.commit();
            return true;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    },
    async updateDefaultAddress(userId, addressId) {
        const t = await db.sequelize.transaction();
        try {
            const address = await db.Address.findOne({
                where: { id: addressId, userId },
                transaction: t
            });

            if (!address) {
                await t.rollback();
                throw new Error("Adres bulunamadı");
            }

            // Tüm adreslerin is_default alanını false yap
            await db.Address.update(
                { is_default: false },
                { where: { userId }, transaction: t }
            );

            // Seçilen adresi varsayılan yap
            await address.update({ is_default: true }, { transaction: t });
            await t.commit();
            return address;

        } catch (error) {
            await t.rollback();
            throw error;
        }
    }
};