import { addToCart } from "../api";
import { useNavigate } from "react-router-dom";
import "../styles/menu.css";
import { useCart } from "../context/CartContext";
{/* <Header /> */}
function Menu({ items }) {
  const navigate = useNavigate();
  const { incrementCart } = useCart();

  // SAFETY CHECK
  if (!Array.isArray(items)) {
    return <p className="menu-message">Invalid menu data</p>;
  }

  if (items.length === 0) {
    return <p className="menu-message">No items available 🍽️</p>;
  }

  const handleAddToCart = async (itemId) => {
    try {
      await addToCart(itemId, 1);
      incrementCart();
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        alert("Failed to add item");
      }
    }
  };

  return (
    <div className="menu-page">
      <h1 className="menu-title">Menu</h1>

      <div className="menu-grid">
        {items.map((item) => (
          <div key={item.id} className="menu-card">

            {/* ✅ IMAGE */}
            <img
              src={
                item.image
                  ? `http://localhost:8000${item.image}`
                  : "/food-placeholder.png"
              }
              alt={item.name}
              className="menu-item-image"
            />

            <div className="menu-card-content">
              <h3 className="menu-item-name">{item.name}</h3>
              <p className="menu-item-price">₹{item.price}</p>
            </div>

            <button
              className="menu-add-btn"
              onClick={() => handleAddToCart(item.id)}
            >
              Add to Cart
            </button>

          </div>
        ))}
      </div>
    </div>
  );
}

export default Menu;
