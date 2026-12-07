const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Order extends Model {
        static associate(models) {
            Order.belongsTo(models.User, {
                foreignKey: 'userId',
                as: 'user'
            });
            Order.hasMany(models.OrderItem, {
                foreignKey: 'orderId',
                as: 'orderItems'
            });
            Order.belongsTo(models.Address, {
                foreignKey: 'addressId',
                as: 'shippingAddress'
            });
            Order.belongsTo(models.OrderStatus, {
                foreignKey: 'statusId',
                as: 'orderStatus'
            });
            Order.hasMany(models.Payment, {
                foreignKey: 'orderId',
                as: 'payments'
            });
            Order.hasMany(models.Return, {
                foreignKey: 'orderId',
                as: 'returns'
            });
        }
    }
    Order.init({
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        addressId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        statusId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        totalAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },

        // Adresi kontroller içerisinden aktararak buraya ekleyeceğiz
        shippingAddressTitle: {
            type: DataTypes.STRING,
            allowNull: false
        },
        shippingAddressText: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        shippingCity: {
            type: DataTypes.STRING,
            allowNull: false
        },
        shippingDistrict: {
            type: DataTypes.STRING,
            allowNull: false
        },
        shippingPostalCode: {
            type: DataTypes.STRING,
            allowNull: false
        },
        shippingCountry: {
            type: DataTypes.STRING,
            allowNull: false
        },
    }, {
        sequelize,
        modelName: 'Order',
        paranoid: true
    });
    return Order;
}