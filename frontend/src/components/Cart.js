import React, { useEffect, useState, useCallback } from "react";
import API_BASE from "../api";
import { useNavigate } from "react-router-dom";

function Cart() {
  const user = JSON.parse(localStorage.getItem("user"));
  const userID = user?.userID;
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);

  // Load cart items
  const loadCart = useCallback(async () => {
    if (!userID) return;
    try {
      const res = await fetch(`${API_BASE}/cart/${userID}`);
      const data = await res.json();
      setCartItems(data);
    } catch (err) {
      console.error(err);
    }
  }, [userID]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleRemove = async (cartID) => {
    try {
      await fetch(`${API_BASE}/cart/${cartID}`, { method: "DELETE" });
      setCartItems(cartItems.filter((item) => item.cartID !== cartID));
    } catch (err) {
      console.error(err);
    }
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // --- New Checkout Function ---
  const handleCheckout = async () => {
    if (!cartItems.length) {
      alert("Your cart is empty.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userID: userID,
          items: cartItems.map((item) => ({
            productID: item.productID,
            quantity: item.quantity,
            price: item.price,
          })),
          totalAmount: totalPrice,
          shippingAddress: user.address,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Order placed successfully!");
        setCartItems([]); // clear cart
        navigate("/orders"); // optionally go to orders page
      } else {
        alert("Failed to place order: " + data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Error placing order.");
    }
  };

  if (!userID) return <p>Please log in to see your cart.</p>;

  return (
    <div style={{ maxWidth: "600px", margin: "50px auto" }}>
      <h2>My Cart</h2>

      {cartItems.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <table border="1" cellPadding="10" style={{ width: "100%" }}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item) => (
                <tr key={item.cartID}>
                  <td>{item.title}</td>
                  <td>${item.price}</td>
                  <td>{item.quantity}</td>
                  <td>${(item.price * item.quantity).toFixed(2)}</td>
                  <td>
                    <button onClick={() => handleRemove(item.cartID)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Total: ${totalPrice.toFixed(2)}</h3>

          {/* --- Checkout Button --- */}
          <button style={{ marginTop: 20 }} onClick={handleCheckout}>
            Checkout
          </button>
        </>
      )}

      <button style={{ marginTop: 20 }} onClick={() => navigate(-1)}>
        Back
      </button>
    </div>
  );
}

export default Cart;
