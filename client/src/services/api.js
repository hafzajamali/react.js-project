import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 35000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("debateai_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("debateai_token");
      localStorage.removeItem("debateai_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
