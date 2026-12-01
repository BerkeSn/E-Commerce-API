const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Comment extends Model {
        static associate(models) {
            Comment.belongsTo(models.User, { foreignKey: 'userId' });
            Comment.belongsTo(models.Product, { foreignKey: 'productId' });
        }
    }
    Comment.init(
        {
            title: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            content: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            rating: {
                type: DataTypes.ENUM('1', '2', '3', '4', '5'),
                allowNull: false,
            }
        },
        {
            sequelize,
            modelName: 'Comment',
            paranoid: true,
        }
    );
    return Comment;
};