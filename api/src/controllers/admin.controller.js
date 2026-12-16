import * as adminService from "../services/admin.service.js";
import * as uploadService from "../services/upload.service.js";
import {
  validateCreateHotelBody,
  validateCreateRoomBody,
  validateCreateUserBody,
  validateUploadBody,
} from "../validators/admin.validator.js";

export async function uploadImages(request, response, next) {
  try {
    const files = validateUploadBody(request.body);
    const urls = await uploadService.saveBase64Images(files);
    response.status(201).json({ urls });
  } catch (error) {
    next(error);
  }
}

export async function getDashboardStats(_request, response, next) {
  try {
    const stats = await adminService.getDashboardStats();
    response.status(200).json({ data: stats });
  } catch (error) {
    next(error);
  }
}

export async function listResource(request, response, next) {
  try {
    const rows = await adminService.listResource(request.params.resource);
    response.status(200).json({ data: rows });
  } catch (error) {
    next(error);
  }
}

export async function getResourceById(request, response, next) {
  try {
    const { resource, id } = request.params;
    const row = await adminService.getResourceById(resource, id);
    response.status(200).json({ data: row });
  } catch (error) {
    next(error);
  }
}

export async function createHotel(request, response, next) {
  try {
    const input = validateCreateHotelBody(request.body);
    const created = await adminService.createHotel(
      input,
      response.locals.admin.id,
      response.locals.requestId,
    );
    response.status(201).json({ data: created });
  } catch (error) {
    next(error);
  }
}

export async function createRoom(request, response, next) {
  try {
    const input = validateCreateRoomBody(request.body);
    const created = await adminService.createRoom(request.params.hotelId, input);
    response.status(201).json({ data: created });
  } catch (error) {
    next(error);
  }
}

export async function createUser(request, response, next) {
  try {
    const input = validateCreateUserBody(request.body);
    const created = await adminService.createUser(input);
    response.status(201).json({ data: created });
  } catch (error) {
    next(error);
  }
}

export async function cancelBooking(request, response, next) {
  try {
    const booking = await adminService.cancelBooking(request.params.id);
    response.status(200).json({ data: booking });
  } catch (error) {
    next(error);
  }
}

export async function updateResource(request, response, next) {
  try {
    const { resource, id } = request.params;
    const updated = await adminService.updateResource(
      resource,
      id,
      request.body ?? {},
      response.locals.admin.id,
    );
    response.status(200).json({ data: updated });
  } catch (error) {
    next(error);
  }
}

export async function deleteResource(request, response, next) {
  try {
    const { resource, id } = request.params;
    await adminService.deleteResource(resource, id, response.locals.admin.id);
    response.sendStatus(204);
  } catch (error) {
    next(error);
  }
}
