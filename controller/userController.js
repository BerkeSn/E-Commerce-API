const db = require('../models');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const jwt = require('jsonwebtoken');
const cookie = require('cookie-parser');
const crypto = require('crypto');
const mailService = require('../service/mailService');

module.exports = {

    async register(req, res, next) {
        try {
            const { username, name, lastname, email, password, phone, role } = req.body;

            const normalizedRole = role.toLowerCase();
            const allowedRoles = ['customer', 'seller'];

            if (!allowedRoles.includes(normalizedRole)) {
                return res.status(403).json({
                    success: false,
                    message: "Geçersiz rol."
                })
            }

            if (!username || !name || !lastname || !email || !password || !phone || !normalizedRole) {
                return res.status(400).json({
                    success: false,
                    message: "Tüm alanları doldurunuz"
                })
            }

            const hashedPassword = await bcrypt.hash(password, 10)

            const isExists = await db.User.findOne({
                where: {
                    [Op.or]: [
                        { username: username },
                        { email: email },
                        { phone: phone }
                    ]
                }
            })

            if (isExists) {
                return res.status(409).json({
                    success: false,
                    message: "Böyle bir kullanıcı mevcut."
                })
            }

            if (phone.length !== 11) {
                return res.status(400).json({
                    success: false,
                    message: "Geçersiz telefon numarası."
                })
            }

            if (!email.includes('@')) {
                return res.status(400).json({
                    success: false,
                    message: "Geçersiz email adresi."
                })
            }

            const user = {
                username: username,
                name: name,
                lastname: lastname,
                email: email,
                password: hashedPassword,
                phone: phone,
                role: normalizedRole
            }

            await db.User.create(user);

            return res.status(200).json({
                success: true,
                message: "Hesap Oluşturuldu."
            })

        } catch (error) {
            next(error);
            console.error(`register error==> ${error}`);
        }
    },
    async login(req, res, next) {
        try {
            const { email, password, confirm } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email ve şifre gereklidir."
                })
            }

            if (password !== confirm) {
                return res.status(409).json({
                    success: false,
                    message: "Girdiğiniz şifreler uyuşmuyor"
                })
            }

            const user = await db.User.findOne({ where: { email: email } });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Kullanıcı bulunamadı."
                })
            }

            const isPasswordValid = await bcrypt.compare(password, user.password);

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: "Geçersiz şifre."
                })
            }

            const shortTimeToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

            const longTimeToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

            await db.RefreshToken.create({
                token: longTimeToken
            })

            res.cookie('refreshToken', longTimeToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            })

            return res.status(200).json({
                success: true,
                message: "Giriş başarılı.",
                token: shortTimeToken
            })

        } catch (error) {
            next(error);
            console.error(`login error==> ${error}`);
        }
    },
    async getUsers(req, res, next) {
        try {
            const users = await db.User.findAll();

            if (!users) {
                return res.status(404).json({
                    success: false,
                    message: "Kullanıcı bulunmuyor"
                })
            }

            return res.status(200).json({
                success: true,
                data: users
            })

        } catch (error) {
            console.error(`getUsers error ==> ${error}`);
            next(error);
        }
    },
    async getUserById(req, res, next) {
        try {
            const id = req.params.id;

            const user = await db.User.findByPk(id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Kullanıcı mevcut değil"
                })
            }

            return res.status(200).json({
                success: true,
                data: user
            })

        } catch (error) {
            console.error(`getUserById error ==> ${error}`);
            next(error);
        }
    },
    async getUserByRole(req, res, next) {
        try {
            const { role } = req.body;

            if (!role) {
                return res.status(404).json({
                    success: false,
                    message: "Aranacak Rol Türünü Girmediniz"
                })
            }

            const users = await db.User.findAll({
                where: {
                    role: role
                }
            })

            if (!users) {
                return res.status(404).json({
                    success: false,
                    message: "Bu Rolde Kullanıcı Mevcut Değil"
                })
            }

            return res.status(200).json({
                success: true,
                data: users
            })

        } catch (error) {
            console.error(`getUserByRole error ==> ${error}`);
            next(error);
        }
    },
    async resetPassword(req, res, next) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: "Email adresi girilmedi"
                });
            }

            const isReset = await mailService.sendResetPasswordEmail(email);
            if (!isReset) {
                return res.status(200).json({
                    success: false,
                    message: "Girdiğiniz mail adresine şifre sıfırlama bilgileri gönderildi."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Şifre başarıyla sıfırlandı. Yeni şifre email adresinize gönderildi."
            });
        } catch (error) {
            console.error(`resetPassword error ==> ${error}`);
            next(error);
        }
    },
    async changePassword(req, res, next) {
        try {
            const {
                email,
                oldPassword,
                confirmPassword,
                newPassword
            } = req.body;

            if (!email || !oldPassword || !confirmPassword || !newPassword) {
                return res.status(400).json({
                    success: false,
                    message: "Tüm alanlar doldurulmalıdır"
                });
            }

            if (newPassword !== confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "Yeni şifre ve onay şifresi eşleşmiyor"
                });
            }

            const user = await db.User.findOne({ where: { email } });
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Kullanıcı bulunamadı"
                });
            }

            const isMatch = await bcrypt.compare(oldPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({
                    success: false,
                    message: "Eski şifre yanlış"
                });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);
            user.password = hashedPassword;
            await user.save();

            return res.status(200).json({
                success: true,
                message: "Şifre başarıyla değiştirildi"
            });

        } catch (error) {
            console.error(`changePassword error ==> ${error}`);
            next(error);
        }
    }
}