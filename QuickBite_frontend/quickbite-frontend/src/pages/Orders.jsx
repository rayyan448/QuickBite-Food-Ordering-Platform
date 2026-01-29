import { useEffect, useState } from "react";
import { getOrders, cancelOrder } from "../api";
import "../styles/orders.css";

function Orders() {
  const [orders, setOrders] = useState(null);

  const fetchOrders = () => {
    getOrders()
      .then(res => setOrders(res.data))
      .catch(err => {
        console.error(err);
        alert("Failed to load orders");
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const statusColor = (status) => {
    switch (status) {
      case "PLACED":
        return "#fbbf24";
      case "CONFIRMED":
        return "#60a5fa";
      case "PREPARING":
        return "#a78bfa";
      case "OUT_FOR_DELIVERY":
        return "#34d399";
      case "DELIVERED":
        return "#22c55e";
      case "CANCELLED":
        return "#ef4444";
      default:
        return "#9ca3af";
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;

    try {
      await cancelOrder(orderId);
      alert("Order cancelled");
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.error || "Cancel failed");
    }
  };

  if (!orders) return <p>Loading orders...</p>;
  if (orders.length === 0) return <p>No orders yet.</p>;

  return (
    <div className="orders-page">
      <h1 className="orders-title">My Orders</h1>

      <div className="orders-list">
        {orders.map(order => (
          <div key={order.id} className="order-card" style={{ marginBottom: "20px" }}>
            <div className="order-header">
              <span className="order-id">Order #{order.id}</span>
              <p>Total: ₹{order.total_amount}</p>
              <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>

              <span
                className="order-status"
                style={{
                  background: statusColor(order.status),
                  padding: "6px 12px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#000",
                }}
              >
                {order.status}
              </span>
            </div>

            <ul className="order-items">
              {order.items.map((item, index) => (
                <li key={index}>
                  {item.item_name} × {item.quantity} — ₹{item.price}
                </li>
              ))}
            </ul>

            {order.status === "PLACED" && (
              <button
                onClick={() => handleCancel(order.id)}
                style={{
                  marginTop: "10px",
                  background: "#ef4444",
                  color: "#fff",
                  border: "none",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Cancel Order
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Orders;
