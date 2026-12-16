import { Router } from "express";
import * as catalogController from "../controllers/catalog.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { hotelIdParamsSchema, hotelSearchSchema } from "../validators/catalog.validator.js";

const catalogRouter = Router();

catalogRouter.get("/cities", catalogController.getCities);

catalogRouter.get(
  "/hotels",
  validate(hotelSearchSchema, {
    source: "query",
    message: "Search filters are invalid.",
  }),
  catalogController.getHotels,
);

catalogRouter.get(
  "/hotels/:id",
  validate(hotelIdParamsSchema, {
    source: "params",
    message: "Hotel identifier is invalid.",
    includeDetails: false,
  }),
  catalogController.getHotel,
);

export default catalogRouter;
