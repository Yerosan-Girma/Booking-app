import express from "express";
import { createUser, updateUser, deleteUser, getUser, getUsers } from "../controllers/user.js";
const router = express.Router();
import verifyToken from "../utils/verifyToken.js";

 router.get("/checkauthentication",verifyToken, (req, res, next) => {
    res.send("Hello user, you are logged in and authenticated");
});

router.post("/", createUser);

// update user
router.put("/:id",  updateUser);

//   delete user
router.delete("/:id", deleteUser);
         


// get user
router.get("/:id", getUser);

// get all users
router.get("/", getUsers);

export default router;
