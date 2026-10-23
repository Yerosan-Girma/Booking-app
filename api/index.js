import express from "express"
const app = express();
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";

const  connect=async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");
    } catch (error) {
        throw error;
    }
};      

 
app.listen(3000,() => {
    connect();
    console.log("Server is running on port 3000");
});

 