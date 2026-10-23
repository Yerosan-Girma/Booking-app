import express from "express"
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoute from "./routes/auth.js";   



const app = express();
dotenv.config();

const connect = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");
    } catch (error) {
        throw error;
    }
};

mongoose.connection.on("disconnected", () => {
    console.log("MongoDB disconnected");
});

mongoose.connection.on("connected", () => {
    console.log("MongoDB connected");

});

// middleware
app.use(express.json());
app.use("/api/auth", authRoute);


app.get("/users", (req, res) => {
    res.send(" get request to the homepage");
});


app.listen(8000, () => {
    connect();
    console.log("Server is running on port 8000");
});
