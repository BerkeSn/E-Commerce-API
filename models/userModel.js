const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class User extends Model {
        static associate(models) {
            User.hasMany(models.Product, {
                foreignKey: 'userId',
                as: 'products'
            });
            User.hasMany(models.WishList, {
                foreignKey: 'userId',
                as: 'wishLists'
            });
            User.hasMany(models.Address, {
                foreignKey: 'userId',
                as: 'addresses'
            });
            User.hasMany(models.Comment, {
                foreignKey: 'userId',
                as: 'comments'
            });
            User.hasMany(models.Order, {
                foreignKey: 'userId',
                as: 'orders'
            });
            User.hasMany(models.Payment, {
                foreignKey: 'userId',
                as: 'payments'
            });
            User.hasMany(models.Return, {
                foreignKey: 'userId',
                as: 'returns'
            });
        }
    }

    User.init(
        {
            username: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            lastname: {
                type: DataTypes.STRING,
                allowNull: false
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: {
                        msg: "Geçerli bir E-Mail adresi girmelisin"
                    }
                }
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false
            },
            phone: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
                validate: {
                    len: {
                        args: [10, 15],
                        msg: "Geçersiz Telefon Numarası"
                    }
                }
            },
            role: {
                type: DataTypes.ENUM(
                    "Admin",
                    "Seller",
                    "Customer"
                ),
                defaultValue: "Customer",
                allowNull: false
            }
        },
        {
            sequelize,
            modelName: "User",
            paranoid: true
        }
    )
    return User
}