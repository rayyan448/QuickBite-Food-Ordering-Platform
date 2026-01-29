import { useEffect, useState } from "react";
import { getCart, updateCartItem, deleteCartItem, checkout } from "../api";
import { useNavigate } from "react-router-dom";
import "../styles/cart.css";
import PaymentModal from "../components/PaymentModal";

function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [showPayment, setShowPayment] = useState(false);

  const fetchCart = async () => {
    const res = await getCart();
    setCart(res.data);
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // ✅ THIS WAS MISSING
  const handlePayment = async (paymentMethod) => {
    try {
      await checkout({ payment_method: paymentMethod });
      alert("Order placed successfully ✅");
      setShowPayment(false);
      navigate("/orders");
    } catch (err) {
      console.error("Checkout failed:", err);
      alert("Payment failed ❌");
    }
  };

  if (!cart) return <p className="cart-loading">Loading cart...</p>;

  return (
    <div className="cart-page">
      <h2 className="cart-title">My Cart 🛒</h2>

      {cart.items.length === 0 ? (
        <p className="cart-empty">Your cart is empty 😕</p>
      ) : (
        <>
          <div className="cart-items">
            {cart.items.map((ci) => (
              <div key={ci.id} className="cart-item">
                <div className="cart-item-info">
                  <h4>{ci.item.name}</h4>
                  <p>₹{ci.item.price}</p>
                </div>

                <div className="cart-item-actions">
                  <button
                    onClick={() =>
                      updateCartItem(ci.id, "decrement").then(fetchCart)
                    }
                  >
                    −
                  </button>

                  <span>{ci.quantity}</span>

                  <button
                    onClick={() =>
                      updateCartItem(ci.id, "increment").then(fetchCart)
                    }
                  >
                    +
                  </button>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      deleteCartItem(ci.id).then(fetchCart)
                    }
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Total: ₹{cart.total_amount}</h3>
            <button
              className="checkout-btn"
              onClick={() => setShowPayment(true)}
            >
              Checkout
            </button>
          </div>
        </>
      )}

      {showPayment && (
        <PaymentModal
          total={cart.total_amount}
          onPay={handlePayment}   // ✅ now works
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}

export default Cart;
