const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class ProductType extends Model {
        static associate(models) {
            ProductType.hasMany(models.Product, {
                foreignKey: 'productTypeId',
                as: 'products'
            });
            ProductType.belongsTo(models.Category, {
                foreignKey: 'categoryId',
                as: 'category'
            });
        }
    }

    ProductType.init(
        {
            name: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true
            },
            slug: {
                type: DataTypes.STRING,
                allowNull: true
            }
        },
        {
            sequelize,
            modelName: "ProductType",
            paranoid: true
        }
    )
    return ProductType
}