import { AppError } from "../utils/appError.js";

export const ADMIN_RESOURCES = new Set(["users", "hotels", "rooms", "bookings"]);

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const HOTEL_CATEGORY_MAP = {
  hotel: "midrange",
  apartment: "midrange",
  resort: "resort",
  villa: "luxury",
  cabin: "guesthouse",
  budget: "budget",
  midrange: "midrange",
  luxury: "luxury",
  guesthouse: "guesthouse",
};

export function isValidUuid(value) {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function assertAdminResource(resource) {
  if (!ADMIN_RESOURCES.has(resource)) {
    throw new AppError(404, "NOT_FOUND", "Admin resource not found.");
  }
}

export function validateUploadBody(body) {
  const files = body?.files;
  if (!Array.isArray(files) || files.length < 1 || files.length > 12) {
    throw new AppError(400, "VALIDATION_ERROR", "Choose between 1 and 12 images.");
  }
  return files;
}

export function validateCreateHotelBody(body) {
  const {
    name,
    type,
    city,
    address,
    description = "",
    cheapestPrice = 0,
    featured = false,
    photos = [],
    phone = null,
    email = null,
  } = body ?? {};

  const parsedPrice = Number(cheapestPrice);
  if (
    ![name, type, city, address].every((value) => typeof value === "string" && value.trim()) ||
    !Number.isFinite(parsedPrice) ||
    parsedPrice < 0
  ) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Name, type, city, address, and a valid price are required.",
    );
  }

  const category = HOTEL_CATEGORY_MAP[String(type).toLowerCase()];
  if (!category) {
    throw new AppError(400, "VALIDATION_ERROR", "Unsupported property type.");
  }

  return {
    name: name.trim(),
    category,
    city: city.trim(),
    address: address.trim(),
    description: String(description),
    cheapestPrice: parsedPrice,
    featured: Boolean(featured),
    photos: Array.isArray(photos) ? photos : [],
    phone: phone || null,
    email: email || null,
  };
}

export function validateCreateRoomBody(body) {
  const { title, desc = "", price, maxPeople = 2, roomNumbers = [] } = body ?? {};
  const parsedPrice = Number(price);
  const parsedMaxPeople = Number(maxPeople);
  const quantity = Array.isArray(roomNumbers) ? roomNumbers.length : 0;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    !Number.isFinite(parsedPrice) ||
    parsedPrice < 0 ||
    !Number.isInteger(parsedMaxPeople) ||
    parsedMaxPeople < 1 ||
    quantity < 1
  ) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Room title, price, guest capacity, and at least one room number are required.",
    );
  }

  return {
    title: title.trim(),
    desc: String(desc),
    price: parsedPrice,
    maxPeople: parsedMaxPeople,
    quantity,
  };
}

export function validateCreateUserBody(body) {
  const { username, email, phone = null, password, isAdmin = false } = body ?? {};
  if (
    typeof username !== "string" ||
    !/^[a-zA-Z0-9_]{3,30}$/.test(username.trim()) ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Provide a username, valid email, and password of 8–72 characters.",
    );
  }

  return {
    fullName: username.trim(),
    username: username.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    phone: phone || null,
    password,
    role: isAdmin ? "admin" : "customer",
  };
}
