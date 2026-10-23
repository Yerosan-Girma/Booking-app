import express from "express"
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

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

 