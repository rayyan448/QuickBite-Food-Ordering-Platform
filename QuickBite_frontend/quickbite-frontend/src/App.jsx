import Cart from "./components/Cart";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import RestaurantList from "./pages/RestaurantList";
import AdminOrders from "./pages/AdminOrders";
import VerifyOtp from "./pages/VerifyOtp";

import Home from "./pages/Home";
import RestaurantMenu from "./components/RestaurantMenu";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./pages/ProtectedRoute";
import AdminRoute from "./pages/AdminRoute";
import { CartProvider } from "./context/CartContext";

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/restaurants" element={<RestaurantList />} />
      <Route
  path="/restaurants/:id/menu"
  element={<RestaurantMenu />}
/>
      <Route 
      path="/cart" 
      element={
      <ProtectedRoute>
        <Cart />
        </ProtectedRoute>
      } 
      />
      <Route path="/orders" element={
        <ProtectedRoute>
          <Orders />
          </ProtectedRoute>
      } />
      <Route path="/admin/orders" element={<AdminOrders />} />
      <Route
  path="/admin/orders"
  element={
    <AdminRoute>
      <AdminOrders />
    </AdminRoute>
  }
/>
<Route path="/verify-otp" element={<VerifyOtp />} />
      
    </Routes>

    </BrowserRouter>
    
    // <div>
    //   <h1>QuickBite</h1>
    //   <Cart />
    // </div>
  );
}

export default App;
