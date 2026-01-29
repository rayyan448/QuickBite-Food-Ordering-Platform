import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { FaShoppingCart } from "react-icons/fa";
import "../styles/header.css";
function Header() {
  const { cartCount } = useCart();
  const navigate = useNavigate();
  return (
    <header className="header">
      <div className="header-inner">
        <h2 className="logo" onClick={() => navigate("/")}>
          QuickBite
        </h2>
        <div className="cart-icon" onClick={() => navigate("/cart")}>
          <FaShoppingCart size={22} />
          {cartCount > 0 && (
            <span className="cart-badge">{cartCount}</span>
          )}
        </div>
      </div>
    </header>
  );
}
export default Header;
