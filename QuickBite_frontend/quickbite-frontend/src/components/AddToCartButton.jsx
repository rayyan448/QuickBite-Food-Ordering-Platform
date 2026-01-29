import api from "../api";

function AddToCartButton({ itemId }) {
  const addToCart = () => {
    api.post("add-to-cart/", {
      item_id: itemId
    })
    .then(() => {
      alert("Item added to cart");
    })
    .catch(err => {
      console.error(err);
    });
  };

  return <button onClick={addToCart}>Add to Cart</button>;
}

export default AddToCartButton;
