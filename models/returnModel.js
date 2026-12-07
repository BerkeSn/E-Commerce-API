const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Return extends Model {
        static associate(models) {
            Return.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
            Return.belongsTo(models.Order, { foreignKey: 'orderId', as: 'order' });
            Return.belongsTo(models.OrderItem, { foreignKey: 'orderItemId', as: 'orderItem' });
        }
    }
    Return.init({
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        orderId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        orderItemId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        reason: {
            type: DataTypes.STRING,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'),
            allowNull: false,
            defaultValue: 'PENDING'
        },
        returnAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        sellerNote: {
            type: DataTypes.STRING,
            allowNull: true
        }
    }, {
        sequelize,
        modelName: 'Return',
        timestamps: true,
        paranoid: true
    });
    return Return;
};