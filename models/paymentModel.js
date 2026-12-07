const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Payment extends Model {
        static associate(models) {
            Payment.belongsTo(models.User, {
                foreignKey: 'userId', as: 'customer'
            });
            Payment.belongsTo(models.Order, {
                foreignKey: 'orderId', as: 'order'
            });
        }
    }

    Payment.init({
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        orderId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED'),
            defaultValue: 'PENDING',
            allowNull: false
        },
        provider: {
            type: DataTypes.ENUM('MockPayment', 'Stripe', 'PayPal', "other"),
            defaultValue: 'MockPayment',
            allowNull: false
        },
        transactionId: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        sequelize,
        modelName: 'Payment',
        paranoid: true,
        timestamps: true
    });

    return Payment;
};