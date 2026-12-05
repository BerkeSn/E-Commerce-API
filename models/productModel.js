const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Product extends Model {
        static associate(models) {
            Product.belongsTo(models.User, {
                foreignKey: 'userId',
                as: 'seller'
            });
            Product.belongsTo(models.ProductType, {
                foreignKey: 'productTypeId',
                as: 'productType'
            });
            Product.hasMany(models.WishList, {
                foreignKey: 'productId',
                as: 'wishList'
            });
            Product.hasMany(models.Comment, {
                foreignKey: 'productId',
                as: 'comments'
            });
            Product.hasMany(models.OrderItem, {
                foreignKey: 'productId',
                as: 'productOrderItems'
            });
        }
    }

    Product.init(
        {
            name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            description: {
                type: DataTypes.STRING,
                allowNull: true
            },
            price: {
                type: DataTypes.DOUBLE,
                allowNull: false
            },
            stock: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            image_url: {
                type: DataTypes.STRING,
                allowNull: true
            },
            slug: {
                type: DataTypes.STRING,
                allowNull: true,
                // defaultValue: this.name
            }
        },
        {
            sequelize,
            modelName: "Product",
            paranoid: true
        }
    )
    return Product
}