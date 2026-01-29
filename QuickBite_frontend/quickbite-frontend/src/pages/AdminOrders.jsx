import { useEffect, useState } from "react";
import { getAdminOrders, updateOrderStatus } from "../api";

function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    const res = await getAdminOrders();
    setOrders(res.data);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    await updateOrderStatus(orderId, status);
    fetchOrders();
  };

  return (
    <div>
      <h1>Admin Orders</h1>

      {orders.map(order => (
        <div key={order.id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "10px" }}>
          <p>Order #{order.id}</p>
          <p>User ID: {order.user}</p>
          <p>Total: ₹{order.total_amount}</p>
          <p>Status: {order.status}</p>

          <select
            value={order.status}
            onChange={(e) => handleStatusChange(order.id, e.target.value)}
          >
            <option value="PLACED">PLACED</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="PREPARING">PREPARING</option>
            <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      ))}
    </div>
  );
}

export default AdminOrders;
