import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const registerStudent = (formData) => API.post("/register", formData);
export const loginStudent = (formData) => API.post("/login", formData);

// Grievance APIs
export const submitGrievance = (data) => API.post("/grievances", data);
export const getAllGrievances = () => API.get("/grievances");
export const getGrievanceById = (id) => API.get(`/grievances/${id}`);
export const updateGrievance = (id, data) => API.put(`/grievances/${id}`, data);
export const deleteGrievance = (id) => API.delete(`/grievances/${id}`);
export const searchGrievances = (title) =>
  API.get(`/grievances/search?title=${title}`);

export default API;
