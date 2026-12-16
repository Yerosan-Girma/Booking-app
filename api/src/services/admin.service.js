import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import * as bookingModel from "../models/booking.model.js";
import * as dashboardModel from "../models/dashboard.model.js";
import * as hotelModel from "../models/hotel.model.js";
import * as roomModel from "../models/room.model.js";
import * as userModel from "../models/user.model.js";
import { AppError } from "../utils/appError.js";
import { assertAdminResource, isValidUuid } from "../validators/admin.validator.js";

const RESOURCE_MODELS = {
  users: userModel,
  hotels: hotelModel,
  rooms: roomModel,
  bookings: bookingModel,
};

const DELETABLE_MODELS = {
  users: userModel,
  hotels: hotelModel,
  rooms: roomModel,
};

function buildHotelSlug(name) {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "property"}-${randomUUID().slice(0, 8)}`;
}

export function getDashboardStats() {
  return dashboardModel.getStats();
}

export function listResource(resource) {
  assertAdminResource(resource);
  return RESOURCE_MODELS[resource].findAllForAdmin();
}

export async function getResourceById(resource, id) {
  assertAdminResource(resource);
  if (resource === "bookings") {
    throw new AppError(400, "INVALID_OPERATION", "Bookings cannot be edited here.");
  }
  if (!isValidUuid(id)) {
    throw new AppError(404, "NOT_FOUND", "Record not found.");
  }

  const row = await RESOURCE_MODELS[resource].findByIdForAdmin(id);
  if (!row) {
    throw new AppError(404, "NOT_FOUND", "Record not found.");
  }
  return row;
}

export function createHotel(input, adminId, requestId) {
  return hotelModel.createWithStarterRoom({
    ownerId: adminId,
    city: input.city,
    name: input.name,
    slug: buildHotelSlug(input.name),
    category: input.category,
    description: input.description,
    address: input.address,
    phone: input.phone,
    email: input.email,
    featured: input.featured,
    cheapestPrice: input.cheapestPrice,
    photos: input.photos,
    requestId,
  });
}

export async function createRoom(hotelId, input) {
  if (!isValidUuid(hotelId)) {
    throw new AppError(400, "VALIDATION_ERROR", "Valid target property identifier is required.");
  }
  try {
    const created = await roomModel.createByAdmin(hotelId, input);
    return { _id: created.id };
  } catch (error) {
    if (error && typeof error === "object" && error.code === "23503") {
      throw new AppError(404, "NOT_FOUND", "Target property not found.");
    }
    if (error && typeof error === "object" && error.code === "23505") {
      throw new AppError(409, "ROOM_ALREADY_EXISTS", "A room category with that title already exists for this property.");
    }
    throw error;
  }
}

export async function createUser(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  try {
    const created = await userModel.createByAdmin({
      fullName: input.fullName,
      username: input.username,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: input.role,
    });
    return { _id: created.id };
  } catch (error) {
    if (error && typeof error === "object" && error.code === "23505") {
      throw new AppError(409, "ACCOUNT_ALREADY_EXISTS", "That email or username is already registered.");
    }
    throw error;
  }
}

export async function cancelBooking(id) {
  if (!isValidUuid(id)) {
    throw new AppError(404, "NOT_FOUND", "Cancelable booking not found.");
  }
  const cancelled = await bookingModel.cancelByAdmin(id);
  if (!cancelled) {
    throw new AppError(404, "NOT_FOUND", "Cancelable booking not found.");
  }
  return cancelled;
}

export async function updateResource(resource, id, body, adminId) {
  if (!isValidUuid(id)) {
    throw new AppError(404, "NOT_FOUND", "Record not found.");
  }

  if (resource === "hotels") {
    await hotelModel.updateByAdmin(id, {
      name: body.name,
      address: body.address,
      description: body.description ?? body.title,
      featured: body.featured,
    });
  } else if (resource === "users") {
    if (id === adminId && body.isAdmin === false) {
      throw new AppError(409, "SELF_DEMOTION_BLOCKED", "You cannot remove your own administrator access.");
    }
    const passwordHash =
      typeof body.password === "string" && body.password.length >= 8
        ? await bcrypt.hash(body.password, 12)
        : null;
    try {
      await userModel.updateByAdmin(id, {
        username: body.username,
        email: body.email,
        phone: body.phone,
        isAdmin: body.isAdmin,
        passwordHash,
      });
    } catch (error) {
      if (error && typeof error === "object" && error.code === "23505") {
        throw new AppError(409, "ACCOUNT_ALREADY_EXISTS", "That email or username is already registered.");
      }
      throw error;
    }
  } else if (resource === "rooms") {
    await roomModel.updateByAdmin(id, {
      title: body.title,
      desc: body.desc,
      price: body.price,
      maxPeople: body.maxPeople,
    });
  } else {
    throw new AppError(400, "INVALID_OPERATION", "This resource cannot be edited.");
  }

  const row = await RESOURCE_MODELS[resource].findByIdForAdmin(id);
  if (!row) {
    throw new AppError(404, "NOT_FOUND", "Record not found.");
  }
  return row;
}

export async function deleteResource(resource, id, adminId) {
  const model = DELETABLE_MODELS[resource];
  if (!model) {
    throw new AppError(404, "NOT_FOUND", "This record cannot be deleted.");
  }
  if (resource === "users" && id === adminId) {
    throw new AppError(409, "SELF_DELETE_BLOCKED", "You cannot delete your own administrator account.");
  }
  if (!isValidUuid(id)) {
    throw new AppError(404, "NOT_FOUND", "Record not found.");
  }

  const deletedCount = await model.deleteById(id);
  if (!deletedCount) {
    throw new AppError(404, "NOT_FOUND", "Record not found.");
  }
}
