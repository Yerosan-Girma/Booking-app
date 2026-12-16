import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  withCredentials: true,
});

export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  return (
    err?.response?.data?.error?.message ||
    err?.response?.data?.message ||
    (typeof err?.response?.data === "string" ? err.response.data : null) ||
    err?.message ||
    fallback
  );
}

export default apiClient;
