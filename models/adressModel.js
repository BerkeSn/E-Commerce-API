const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Address extends Model {
        static associate(models) {
            Address.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
            Address.hasMany(models.Order, { foreignKey: 'addressId' });
        }
    }

    Address.init(
        {
            title: {
                type: DataTypes.STRING,
                allowNull: false
            },
            address_text: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            city: {
                type: DataTypes.STRING,
                allowNull: false
            },
            country: {
                type: DataTypes.STRING,
                allowNull: false
            },
            district: {
                type: DataTypes.STRING,
                allowNull: false
            },
            postal_code: {
                type: DataTypes.STRING,
                allowNull: false
            },
            is_default: {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false
            }
        },
        {
            sequelize,
            modelName: 'Address',
            paranoid: true
        }
    );

    return Address;
};