import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js";
import { requireAdmin, requireAuth } from "../middlewares/auth.middleware.js";

const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.post("/upload", adminController.uploadImages);
adminRouter.get("/dashboard/stats", adminController.getDashboardStats);

adminRouter.post("/hotels", adminController.createHotel);
adminRouter.post("/rooms/:hotelId", adminController.createRoom);
adminRouter.post("/users", adminController.createUser);
adminRouter.put("/bookings/:id/cancel", adminController.cancelBooking);

adminRouter.get("/:resource", adminController.listResource);
adminRouter.get("/:resource/:id", adminController.getResourceById);
adminRouter.put("/:resource/:id", adminController.updateResource);
adminRouter.delete("/:resource/:id", adminController.deleteResource);

export default adminRouter;
