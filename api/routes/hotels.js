import express from "express";
import Hotel from "../models/Hotel.js";
const router = express.Router();
import { createError } from "../utils/error.js";
import { createHotel, updateHotel, deleteHotel, getHotel, getHotels } from "../controllers/hotels.js";
// create hotel
router.post("/", createHotel);


// update hotel
router.put("/:id",  updateHotel);

//   delete hotel
router.delete("/:id", deleteHotel);
         


// get hotel
router.get("/:id", getHotel);

// get all hotels
router.get("/", getHotels);
 
 



export default router;