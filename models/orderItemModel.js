const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class OrderItem extends Model {
        static associate(models) {
            OrderItem.belongsTo(models.Order, {
                foreignKey: 'orderId',
                as: 'parentOrder'
            });
            OrderItem.belongsTo(models.Product, {
                foreignKey: 'productId',
                as: 'productDetails'
            });
            OrderItem.belongsTo(models.User, {
                foreignKey: 'sellerId',
                as: 'seller'
            });
            OrderItem.hasMany(models.Return, {
                foreignKey: 'orderItemId',
                as: 'returns'
            });
        }
    }
    OrderItem.init({
        orderId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        productId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        sellerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        unitPrice: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        }
    }, {
        sequelize,
        modelName: 'OrderItem',
        paranoid: true
    });
    return OrderItem;
}