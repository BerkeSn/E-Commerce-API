const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Basket extends Model {
        static associate(models) {
            Basket.belongsTo(models.User, {
                foreignKey: 'userId',
                as: 'user'
            });

            Basket.hasMany(models.BasketItem, {
                foreignKey: 'basketId',
                as: 'items',
                onDelete: 'CASCADE'
            });
        }
    }

    Basket.init(
        {
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                unique: true
            }
        },
        {
            sequelize,
            modelName: 'Basket'
        }
    );

    return Basket;
};