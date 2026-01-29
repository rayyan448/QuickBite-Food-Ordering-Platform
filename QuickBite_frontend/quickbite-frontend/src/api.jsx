import axios from "axios";
const api = axios.create({
  baseURL: "http://localhost:8000/api/",
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));
export const getOrders = () => api.get("orders/");
export const getCart = () => api.get("cart/");
export const getRestaurants = () => api.get("restaurants/");
export const getMenu = (restaurantId) =>
  api.get(`restaurants/${restaurantId}/menu/`);
export const addToCart = (itemId, quantity = 1) =>
  api.post("cart/add-to-cart/", {
    item_id: itemId,
    quantity,
  });
export const updateCartItem = (id, action) =>
  api.patch(`cart-item/${id}/`, { action });
export const deleteCartItem = (id) =>
  api.delete(`cart-item/${id}/delete/`);
export const checkout = (data) => api.post("checkout/", data);
export const cancelOrder = (orderId) =>
  api.post(`orders/${orderId}/cancel/`);
export const getAdminOrders = () => api.get("admin/orders/");
export const updateOrderStatus = (orderId, status) =>
  api.patch(`admin/orders/${orderId}/status/`, { status });
export const getProfile = () => api.get("profile/");
export const signup = (data) => 
  api.post("signup/", data);
export const verifyOtp = (data) =>
  api.post("verify-otp/", data);

export default api;
