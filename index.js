import dotenv from 'dotenv';
dotenv.config()
import mongoose from 'mongoose';
import  express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import UserRoute from './Routes/userRouter.js';
import AdminRoute from './Routes/adminRouter.js';
import morgan from 'morgan';
import { STATUS_CODES } from './utils/constants.js';
//import AdminRoute from './Routes/adminRouter.js';

const app=express();
app.use(express.json({ limit: "50mb" }));
app.use(cookieParser());


app.use(cors({
    origin:globalThis.process.env.FRONT_END_URL,
    credentials:true,
}));
app.use(morgan('dev'));

// mongoose.connect(globalThis.process.env.MONGO_URL)
// .then(()=>console.log("mongodb connected"))
// .catch((error)=>console.log(error))
if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is missing");
}
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("MongoDB connected successfully"))
    .catch((error) => console.error("MongoDB connection failed:", error.message));

app.use('/api/users',UserRoute)
app.use('/api/admin',AdminRoute)

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ReadHaven Backend is running successfully!"
    });
});


app.use((err, req, res, next) => {
    console.error("Error Middleware Triggered:", err.message);
    console.log("Response Object:", res); // Debug res object

    if (!res || typeof res.status !== "function") {
        console.error("Invalid Response Object:", res);
        return next(err); // Prevent crash
    }

    const statusCode = err.statusCode || STATUS_CODES.SERVER_ERROR;
    return res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
});


// const  PORT=globalThis.process.env.PORT
// app.listen(PORT,console.log(`running on port ${PORT}`));
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});

