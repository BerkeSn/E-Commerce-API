const db = require('../models');

module.exports = {
    async getProductTypes(req, res, next) {
        try {
            const productTypes = await db.ProductType.findAll({
                attributes: ['id', 'name']
            });
            return res.status(200).json({
                success: true,
                data: productTypes
            });
        } catch (error) {
            console.error(`getProductTypes Error ==> ${error}`);
            next(error);
        }
    },
    async getProductTypeById(req, res, next) {
        try {
            const { id } = req.params;
            const productType = await db.ProductType.findByPk(id, {
                attributes: ['id', 'name']
            });
            if (!productType) {
                return res.status(404).json({
                    success: false,
                    message: 'Ürün tipi bulunamadı'
                });
            }
            return res.status(200).json({
                success: true,
                data: productType
            });
        } catch (error) {
            console.error(`getProductTypeById Error ==> ${error}`);
            next(error);
        }
    },
    async createProductType(req, res, next) {
        try {
            const { name, categoryId } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: 'İsim gereklidir'
                });
            }

            const existingProductType = await db.ProductType.findOne({ where: { name } });
            if (existingProductType) {
                return res.status(400).json({
                    success: false,
                    message: 'Bu isimde bir ürün tipi zaten mevcut'
                });
            }

            const category = await db.Category.findByPk(categoryId);

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Kategori bulunamadı'
                });
            }

            const existingProductTypeWithCategory = await db.ProductType.findOne({
                where: {
                    name,
                    categoryId
                }
            });
            if (existingProductTypeWithCategory) {
                return res.status(400).json({
                    success: false,
                    message: 'Bu isimde bir ürün tipi bu kategoride zaten mevcut'
                });
            }

            const newProductType = await db.ProductType.create({ name, categoryId });

            return res.status(201).json({
                success: true,
                data: newProductType
            });
        } catch (error) {
            console.error(`createProductType Error ==> ${error}`);
            next(error);
        }
    },
    async updateProductType(req, res, next) {
        try {
            const { id } = req.params;
            const { name, categoryId } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: 'İsim gereklidir'
                });
            }
            if (!categoryId) {
                return res.status(400).json({
                    success: false,
                    message: 'Kategori ID gereklidir'
                });
            }
            const category = await db.Category.findByPk(categoryId);
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Kategori bulunamadı'
                });
            }

            const productType = await db.ProductType.findByPk(id);

            if (!productType) {
                return res.status(404).json({
                    success: false,
                    message: 'Ürün tipi bulunamadı'
                });
            }
            productType.name = name;
            productType.categoryId = categoryId;
            await productType.save();
            return res.status(200).json({
                success: true,
                data: productType
            });
        } catch (error) {
            console.error(`updateProductType Error ==> ${error}`);
            next(error);
        }
    },
    async deleteProductType(req, res, next) {
        try {
            const { id } = req.params;
            const productType = await db.ProductType.findByPk(id);
            if (!productType) {
                return res.status(404).json({
                    success: false,
                    message: 'Ürün tipi bulunamadı'
                });
            }
            await productType.destroy();
            return res.status(200).json({
                success: true,
                message: 'Ürün tipi başarıyla silindi'
            });
        } catch (error) {
            console.error(`deleteProductType Error ==> ${error}`);
            next(error);
        }
    },
    async addProductTypeToCategory(req, res, next) {
        try {
            const { categoryId, productTypeId } = req.body;

            if (!categoryId) {
                return res.status(400).json({
                    success: false,
                    message: 'Kategori ID gereklidir'
                });
            }
            if (!productTypeId) {
                return res.status(400).json({
                    success: false,
                    message: 'Ürün tipi ID gereklidir'
                });
            }

            const category = await db.Category.findByPk(categoryId);
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Kategori bulunamadı'
                });
            }

            const productType = await db.ProductType.findByPk(productTypeId);
            if (!productType) {
                return res.status(404).json({
                    success: false,
                    message: 'Ürün tipi bulunamadı'
                });
            }

            productType.categoryId = categoryId;
            await productType.save();
            return res.status(200).json({
                success: true,
                data: productType
            });
        } catch (error) {
            console.error(`addProductTypeToCategory Error ==> ${error}`);
            next(error);
        }
    }
}
