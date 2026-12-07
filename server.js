require('dotenv').config();
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const express = require('express');
const db = require('./models');
const app = express();
const PORT = process.env.PORT || 3000;


// Router Tanımlamaları
const userRouter = require('./router/userRouter');
const productRouter = require('./router/productRouter');
const productTypeRouter = require('./router/productTypeRouter');
const categoryRouter = require('./router/categoryRouter');
const wishListRouter = require('./router/wishListRouter');
const addressRouter = require('./router/addressRouter');
const commentRouter = require('./router/commentRouter');
const basketRouter = require('./router/basketRouter');
const orderRouter = require('./router/orderRouter');
const paymentRouter = require('./router/paymentRouter');
const returnRouter = require('./router/returnRouter');




// Middleware Tanımlamaları
const middleware = require('./middleware/middleware');
const rateLimit = require('./middleware/rateLimitMiddleware');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(helmet());
app.use(cors());


//Router
app.use(rateLimit);
app.use('/api/user', userRouter);
app.use('/api/product', productRouter);
app.use('/api/productType', productTypeRouter);
app.use('/api/category', categoryRouter);
app.use('/api/wishList', wishListRouter);
app.use('/api/address', addressRouter);
app.use('/api/comment', commentRouter);
app.use('/api/basket', basketRouter);
app.use('/api/order', orderRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/return', returnRouter);



app.use(middleware.pageNotFound);
app.use(middleware.globalErrorHandling);

async function connect() {
    try {
        await db.sequelize.authenticate();
        console.log("Connection has been established successfully");

        await db.sequelize.sync({ alter: true });
        console.log("Database sync");

        app.listen(PORT, () => {
            console.log(`Server running on ==> ${PORT}`)
        });
    } catch (error) {
        console.log(`Connection Error ====> ${error}`);
    }
}

connect();