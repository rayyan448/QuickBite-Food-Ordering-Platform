import "../styles/payment.css";

function PaymentModal({ total, onPay, onClose }) {
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Pay ₹{total}</h3>

        <button onClick={() => onPay("COD")}>💵 Cash on Delivery</button>
        <button onClick={() => onPay("CARD")}>💳 Card</button>
        <button onClick={() => onPay("UPI")}>📱 UPI</button>
        

        <button className="close-btn" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default PaymentModal;
