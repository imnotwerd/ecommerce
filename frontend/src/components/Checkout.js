import React, { useState } from "react";
import API_BASE from "../api";

function Checkout({ userID, cartItems }) {
  const [address, setAddress] = useState("");

  const handleCheckout = () => {
    fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userID,
        items: cartItems,
        shippingAddress: address,
      }),
    })
      .then((res) => res.json())
      .then((data) => console.log("Order placed:", data))
      .catch((err) => console.error(err));
  };

  return (
    <div>
      <h2>Checkout</h2>
      <textarea
        placeholder="Shipping Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      ></textarea>
      <button onClick={handleCheckout}>Place Order</button>
    </div>
  );
}

export default Checkout;
