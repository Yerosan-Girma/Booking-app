import express from "express";
import { createUser, updateUser, deleteUser, getUser, getUsers } from "../controllers/user.js";
const router = express.Router();
import verifyToken from "../utils/verifyToken.js";
import { verifyUser } from "../utils/verifyToken.js";
import { verifyAdmin } from "../utils/verifyToken.js";

//  router.get("/checkauthentication",verifyToken, (req, res, next) => {
//     res.send("Hello user, you are logged in and authenticated");
// });

// router.get("/checkuser/:id", verifyUser, (req, res, next) => {
//     res.send("Hello user, you are logged in and authenticated");
// }    
// );
// // check user is admin
// router.get("/checkadmin/:id",  verifyAdmin, (req, res, next) => {
//     res.send("Hello admin, you are logged in and deleting and updating and getting all users");
// });

router.post("/", verifyAdmin, createUser);

// update user
router.put("/:id",  verifyAdmin, updateUser);

//   delete user
router.delete("/:id", verifyAdmin, deleteUser);
         


// get user
router.get("/:id", verifyAdmin, getUser);

// get all users
router.get("/", verifyAdmin, getUsers);

export default router;
