import cors from "cors";
import express from "express"
import userRouter from './routes/user.routes'
import authRouter from './routes/auth.route'
import adminRouter from './routes/admin.routes'
import cookieParser from "cookie-parser";
import otpRouter from './routes/otp.route';
import gigRouter from './routes/gig.routes';
import categoryRouter from './routes/category.route';
import chatRouter from './routes/chat.route';
import searchRouter from './routes/search.route';
import jobRouter from './routes/job.route';
import proposalRouter from "./routes/proposal.route"
import orderRouter from './routes/order.routes';
import reviewRouter from './routes/review.route';
import recommendationRouter from './routes/recommendation.routes'
import contactRouter from './routes/contact.routes'
import { errorHandler } from "./middleware/error.middleware";
const app = express();

app.use(express.urlencoded({extended:true}))
app.use(express.json());
app.use(cookieParser());
app.use(cors({origin:"http://localhost:5173",credentials:true}));
app.use('/api/v1/users',userRouter);
app.use('/api/v1/auth',authRouter);
app.use('/api/v1/admin',adminRouter);
app.use('/api/v1/otp',otpRouter);
app.use('/api/v1/gig',gigRouter);
app.use('/api/v1',categoryRouter);
app.use('/api/v1/chats',chatRouter);
app.use('/api/v1/search',searchRouter);
app.use('/api/v1/jobs',jobRouter);
app.use('/api/v1/proposals',proposalRouter);
app.use('/api/v1/orders',orderRouter);
app.use('/api/v1/reviews',reviewRouter);
app.use('/api/v1/recommendations',recommendationRouter);
app.use('/api/v1/contact',contactRouter);

app.use(errorHandler);

export {app};