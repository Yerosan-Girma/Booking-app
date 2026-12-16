import * as catalogService from "../services/catalog.service.js";

export async function getCities(_request, response, next) {
  try {
    const cities = await catalogService.listCities();
    response.status(200).json({ data: cities });
  } catch (error) {
    next(error);
  }
}

export async function getHotels(_request, response, next) {
  try {
    const hotels = await catalogService.listHotels(response.locals.validated.query);
    response.status(200).json({ data: hotels });
  } catch (error) {
    next(error);
  }
}

export async function getHotel(_request, response, next) {
  try {
    const hotel = await catalogService.getHotel(response.locals.validated.params.id);
    response.status(200).json({ data: hotel });
  } catch (error) {
    next(error);
  }
}
