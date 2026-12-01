const { ValidationError } = require("sequelize");

module.exports = {
    globalErrorHandling(err, req, res, next) {
        try {
            const errorCode = err.statusCode || err.status || 500
            const errorStack = err.stack;
            const message = err.message || "Internal Server Error";

            if (err instanceof ValidationError) {
                console.error(`Input eksik ya da format yanlış`)
                return res.status(400).json({
                    success: false,
                    message: "Tüm alanları doldurunuz"
                })
            }

            console.log(`Global Error Handling ==> ${errorCode}, ${req.originalUrl} ==> ${errorStack}`);

            return res.status(errorCode).json({
                success: false,
                message: `GlobalErrorHandling: ${message}`
            })

        } catch (error) {
            console.error(error);
        }
    },
    pageNotFound(req, res, next) {
        return res.status(404).json({
            success: false,
            message: "Not found"
        })
    },

}