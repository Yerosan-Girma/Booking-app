import express from "express";
import Hotel from "../models/Hotel.js";
const router = express.Router();
import { createError } from "../utils/error.js";
import { createHotel, updateHotel, deleteHotel, getHotel, getHotels } from "../controllers/hotels.js";
import { verifyAdmin } from "../utils/verifyToken.js";
import { countByCity, countByType } from "../controllers/hotels.js";

// create hotel
router.post("/", verifyAdmin, createHotel);


// update hotel
router.put("/:id", verifyAdmin, updateHotel);

//   delete hotel
router.delete("/:id", verifyAdmin, deleteHotel);



// get hotel
router.get("/find/:id", getHotel);


// get all hotels
router.get("/", verifyAdmin, getHotels);
router.get("/countByCity", getHotels, countByCity);
router.get("/countByType", getHotels, countByType);





export default router;