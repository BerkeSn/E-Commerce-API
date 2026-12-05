const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class BasketItem extends Model {
        static associate(models) {
            BasketItem.belongsTo(models.Basket, {
                foreignKey: 'basketId',
                as: 'basket'
            });

            BasketItem.belongsTo(models.Product, {
                foreignKey: 'productId',
                as: 'product'
            });
        }
    }

    BasketItem.init(
        {
            basketId: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            productId: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 1,
                validate: {
                    min: 1
                }
            }
        },
        {
            sequelize,
            modelName: 'BasketItem'
        }
    );

    return BasketItem;
};