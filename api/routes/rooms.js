import express from "express";
const router = express.Router();
import { createRoom, updateRoom, deleteRoom, getRoom, getRooms } from "../controllers/room.js";
import { verifyAdmin } from "../utils/verifyToken.js";


router.get("/", (req, res) => {
    res.send(" get request to the rooms route")
});


router.post("/:hotelid", verifyAdmin, createRoom);
    // update user
router.put("/:id",  verifyAdmin, updateRoom);

//   delete user
router.delete("/:id/:hotelid", verifyAdmin, deleteRoom);
         


// get user

router.get("/:id", verifyAdmin, getRoom);

// get all users
router.get("/", verifyAdmin, getRooms);


export default router;
