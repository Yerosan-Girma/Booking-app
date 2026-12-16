import * as catalogModel from "../models/catalog.model.js";
import { AppError } from "../utils/appError.js";

export function listCities() {
  return catalogModel.findCities();
}

export function listHotels(query) {
  return catalogModel.searchHotels(query);
}

export async function getHotel(id) {
  const hotel = await catalogModel.findPublicHotelById(id);
  if (!hotel) {
    throw new AppError(404, "HOTEL_NOT_FOUND", "The requested property is not available.");
  }
  return hotel;
}
