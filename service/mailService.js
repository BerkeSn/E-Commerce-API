const db = require('../models');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

async function sendResetPasswordEmail(email) {
    try {
        const user = await db.User.findOne({ where: { email } });

        if (!user) {
            return false;
        }

        const newPassword = crypto.randomBytes(6).toString('hex');
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: user.email,
            subject: 'Reset Password',
            text: `Your new password is: ${newPassword}`
        });

        user.password = hashedPassword;
        await user.save();

        return true;
    } catch (error) {
        console.error(`resetPassword service error: ${error}`);
        throw error;
    }
}

module.exports = {
    sendResetPasswordEmail
}