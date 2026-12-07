const db = require('../models');
const addressService = require('../service/addressService');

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
        try {
            const userId = req.user.id;

            // Servisi çağırıp verileri gönderiyoruz
            const newAddress = await addressService.addAddress(userId, req.body);

            return res.status(201).json({
                success: true,
                message: "Adres başarıyla eklendi",
                data: newAddress
            });

        } catch (error) {
            console.error(`addAddress Controller Error ===> ${error}`);

            // Eğer service içinden zorunlu alan hatası fırlattıysak 400 dönelim
            if (error.message === "Tüm alanlar doldurulmalıdır") {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            next(error);
        }
    },
    // Kullanıcının adresini güncelle
    async updateAddress(req, res, next) {
        try {
            const userId = req.user.id;
            const addressId = req.params.id;

            // Bütün ağır işi ve transaction'ı servise devrediyoruz
            const updatedAddress = await addressService.updateAddress(userId, addressId, req.body);

            return res.status(200).json({
                success: true,
                message: "Adres başarıyla güncellendi",
                data: updatedAddress
            });

        } catch (error) {
            console.error(`updateAddress Controller Error ===> ${error}`);

            // Servisten "Adres bulunamadı" hatası fırlatıldıysa 404 dönelim
            if (error.message === "Adres bulunamadı") {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            next(error);
        }
    },
    // Kullanıcının adreslerini sil
    async deleteAddress(req, res, next) {
        try {
            const userId = req.user.id;
            const addressId = req.params.id;

            // Bütün ağır işi ve transaction'ı servise devrediyoruz
            await addressService.deleteAddress(userId, addressId);

            return res.status(200).json({
                success: true,
                message: "Adres başarıyla silindi"
            });

        } catch (error) {
            console.error(`deleteAddress Controller Error ===> ${error}`);

            if (error.message === "Adres bulunamadı") {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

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
        try {
            const userId = req.user.id;
            const addressId = req.params.id;

            // Ağır işi ve transaction'ı servise devrediyoruz
            const updatedAddress = await addressService.updateDefaultAddress(userId, addressId);

            return res.status(200).json({
                success: true,
                message: "Varsayılan adres başarıyla güncellendi",
                data: updatedAddress
            });
        } catch (error) {
            console.error(`updateDefaultAddress Error ===> ${error}`);

            if (error.message === "Adres bulunamadı") {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            next(error);
        }
    }

}