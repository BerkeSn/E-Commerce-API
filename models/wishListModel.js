const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class WishList extends Model {
        static associate(models) {
            // define association here
            WishList.belongsTo(models.Product, {
                foreignKey: 'productId',
                as: 'product'
            });
            WishList.belongsTo(models.User, {
                foreignKey: 'userId',
                as: 'user'
            });
        }
    }
    WishList.init(
        {
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            productId: {
                type: DataTypes.INTEGER,
                allowNull: false
            }
        },
        {
            sequelize,
            modelName: 'WishList',
            paranoid: true
        }
    );
    return WishList;
};