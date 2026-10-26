import User from "../models/User.js";
import { createError } from "../utils/error.js";
import bcrypt from "bcryptjs";
export const register = async (req, res, next) => {
    
    try {
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(req.body.password, salt);

        const newUser = new User({
            username: req.body.username,
            email: req.body.email,
            password: hash,
        });
        const user = await newUser.save();
        res.status(200).json("User has been created.");
    } catch (err) {
        next(err);
    }
}

// login
export const login = async (req, res, next) => {
    try {
        const user = await User.findOne({ username: req.body.username });
        if (!user) return next(createError(404, "User not found!"));

        const isPasswordCorrect = await bcrypt.compare(req.body.password, user.password);
        if (!isPasswordCorrect) return next(createError(400, "Wrong password!"));
        const { password, isAdmin, ...otherDetails } = user._doc;
        res.status(200).json(otherDetails);
    } catch (err) {
        next(err);
    }
};

         