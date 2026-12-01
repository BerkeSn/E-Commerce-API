module.exports = {
    async verifyAdmin(req, res, next) {
        try {
            const user = req.user;

            if (user.role === 'Admin') {
                return next();
            }

            return res.status(403).json({
                success: false,
                message: "Yetkisiz Giriş"
            })

        } catch (error) {
            console.error(`verifyAdmin Error ==> ${error}`);
            next(error)
        }
    },
    async verifySeller(req, res, next) {
        try {
            const user = req.user;

            if (user.role == 'Seller' || user.role == 'Admin') {
                return next();
            }

            return res.status(403).json({
                success: false,
                message: "Yetkisiz Giriş"
            })


        } catch (error) {
            console.error(`verifySeller Error ==> ${error}`)
            next(error)
        }
    }
}