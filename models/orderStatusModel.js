const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class OrderStatus extends Model {
        static associate(models) {
            OrderStatus.hasMany(models.Order, {
                foreignKey: 'statusId',
                as: 'statusOrders'
            });
        }
    }
    OrderStatus.init({
        name: {
            type: DataTypes.ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
            allowNull: false,
            unique: true
        }
    }, {
        sequelize,
        modelName: 'OrderStatus',
        paranoid: true
    });
    return OrderStatus;
}