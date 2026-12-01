const db = require('../models');

module.exports = {
    async getAllCategories(req, res, next) {
        try {
            const categories = await db.Category.findAll({
                include: [
                    {
                        model: db.ProductType,
                        as: 'productTypes',
                        attributes: ['id', 'name']
                    }
                ]
            });
            return res.status(200).json({
                success: true,
                data: categories
            });
        } catch (error) {
            console.error(`getAllCategories error:`, error)
            next(error);
        }
    },
    async getCategoryById(req, res, next) {
        try {
            const id = req.params.id;

            const category = await db.Category.findByPk(id, {
                include: [
                    {
                        model: db.ProductType,
                        as: 'productTypes',
                        attributes: ['id', 'name']
                    }
                ]
            });

            if (!category) {
                return res.status(404).json({
                    success: false,
                    error: 'Kategori bulunamadı'
                }
                );
            }
            return res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            console.error(`getCategoryById error:`, error)
            next(error);
        }
    },
    async getProductsByCategoryId(req, res, next) {
        try {
            const { categoryId } = req.params;

            const category = await db.Category.findByPk(categoryId, {
                include: [
                    {
                        model: db.ProductType,
                        as: 'productTypes',
                        attributes: ['id', 'name']
                    }
                ]
            });

            if (!category) {
                return res.status(404).json({
                    success: false,
                    error: 'Kategori bulunamadı'
                });
            }

            return res.status(200).json({
                success: true,
                data: category.productTypes
            });
        } catch (error) {
            console.error(`getProductByCategoryId error:`, error)
            next(error);
        }
    },
    async createCategory(req, res, next) {
        try {
            const { name } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    error: 'İsim gerekli'
                });
            }

            const category = await db.Category.create(
                {
                    name
                }
            );

            return res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            console.error(`createCategory error:`, error)
            next(error);
        }
    },
    async updateCategory(req, res, next) {
        try {
            const id = req.params.id;
            const { name } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    error: 'İsim gerekli'
                });
            }

            const category = await db.Category.findByPk(id);

            if (!category) {
                return res.status(404).json({
                    success: false,
                    error: 'Kategori bulunamadı'
                });
            }
            await category.update({
                name
            });
            return res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            console.error(`updateCategory error:`, error)
            next(error);
        }
    },
    async deleteCategory(req, res, next) {
        try {
            const id = req.params.id;

            const category = await db.Category.findByPk(id);

            if (!category) {
                return res.status(404).json({
                    success: false,
                    error: 'Kategori bulunamadı'
                });
            }

            await category.destroy();
            return res.status(200).json({
                success: true,
                data: null
            });
        } catch (error) {
            console.error(`deleteCategory error:`, error)
            next(error);
        }
    }
};