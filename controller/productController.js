const db = require('../models');

module.exports = {
    async getProducts(req, res, next) {
        try {
            const products = await db.Product.findAll({
                attributes: {
                    exclude: ['createdAt', 'updatedAt', 'deletedAt'],
                },
                include: [
                    {
                        model: db.ProductType,
                        as: 'productType',
                        attributes: ['id', 'name']
                    },
                    {
                        model: db.User,
                        as: 'seller',
                        attributes: ['id', 'username']
                    }
                ]
            });

            return res.status(200).json({
                success: true,
                data: products
            });

        } catch (error) {
            console.error(`getProducts Error ==> ${error}`);
            next(error);
        }
    },
    async createProduct(req, res, next) {
        try {
            const { name, price, description, stock, productTypeId } = req.body;
            const user = req.user

            if (!name || !price || !description || !stock || !productTypeId) {
                return res.status(400).json({
                    success: false,
                    message: 'Tüm Alanları Doldurunuz'
                });
            }

            const productType = await db.ProductType.findByPk(productTypeId);

            if (!productType) {
                return res.status(404).json({
                    success: false,
                    message: 'Böyle bir ürün tipi mevcut değil'
                });
            }

            if (price <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Geçersiz fiyat değeri'
                });
            }
            if (stock < 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Geçersiz stok değeri'
                });
            }

            if (typeof price !== 'number') {
                return res.status(400).json({
                    success: false,
                    message: 'Fiyat değeri sayısal olmalıdır'
                });
            }
            if (typeof stock !== 'number') {
                return res.status(400).json({
                    success: false,
                    message: 'Stok değeri sayısal olmalıdır'
                });
            }

            const newProduct = await db.Product.create(
                {
                    name,
                    price,
                    description,
                    stock,
                    productTypeId,
                    userId: user.id
                }
            );

            return res.status(201).json({
                success: true,
                data: newProduct
            });
        } catch (error) {
            console.error(`createProduct Error ==> ${error}`);
            next(error);
        }
    },
    async getProductById(req, res, next) {
        try {

            const id = req.params.id;

            const product = await db.Product.findByPk(id, {
                attributes: {
                    exclude: ['createdAt', 'updatedAt']
                }
            });

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Böyle bir ürün mevcut değil'
                });
            }

            return res.status(200).json({
                success: true,
                data: product
            });
        } catch (error) {
            console.error(`getProductById Error ==> ${error}`);
            next(error);
        }
    },
    async updateProduct(req, res, next) {
        try {
            const id = req.params.id;
            const user = req.user;
            const { name, price, description, stock, productTypeId } = req.body;

            const product = await db.Product.findByPk(id);

            if (product.userId !== user.id && user.role !== 'Admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Bu ürünü güncelleme yetkiniz yok'
                });
            }

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Böyle bir ürün mevcut değil'
                });
            }

            const productType = await db.ProductType.findByPk(productTypeId);

            if (!productType) {
                return res.status(404).json({
                    success: false,
                    message: 'Böyle bir ürün tipi mevcut değil'
                });
            }

            await product.update(
                {
                    name,
                    price,
                    description,
                    stock,
                    productTypeId
                }
            );

            return res.status(200).json({
                success: true,
                data: product
            });

        } catch (error) {
            console.error(`updateProduct Error ==> ${error}`);
            next(error);
        }
    },
    async deleteProduct(req, res, next) {
        try {
            const id = req.params.id;
            const user = req.user;

            const product = await db.Product.findByPk(id);
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Böyle bir ürün mevcut değil'
                });
            }

            if (product.userId !== user.id && user.role !== 'Admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Bu ürünü silme yetkiniz yok'
                });
            }

            await product.destroy();

            return res.status(200).json({
                success: true,
                message: 'Ürün başarıyla silindi'
            });

        } catch (error) {
            console.error(`deleteProduct Error ==> ${error}`);
            next(error);
        }
    }
}