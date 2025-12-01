import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../api";

function OrdersPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const userID = user?.userID;
  const navigate = useNavigate(); // for back navigation

  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!userID) return;

    fetch(`${API_BASE}/orders/${userID}`)
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((order) => ({
          ...order,
          totalAmount: Number(order.totalAmount || 0),
          items: (order.items || []).map((item) => ({
            ...item,
            price: Number(item.price || 0),
          })),
        }));
        setOrders(formatted);
      })
      .catch((err) => console.error(err));
  }, [userID]);

  if (!userID) return <p>Please login to see your orders.</p>;

  return (
    <div style={{ maxWidth: "800px", margin: "50px auto" }}>
      <h2>My Orders</h2>

      {/* Back button */}
      <button
        style={{ marginBottom: 20 }}
        onClick={() => navigate("/products")}
      >
        Back to Products
      </button>

      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        orders.map((order) => (
          <div
            key={order.orderID}
            style={{
              border: "1px solid #ccc",
              padding: 10,
              marginBottom: 10,
              borderRadius: 5,
            }}
          >
            <h4>
              Order #{order.orderID} - {order.status}
            </h4>
            <p>Total: ${order.totalAmount.toFixed(2)}</p>
            <p>Shipping: {order.shippingAddress}</p>
            <ul>
              {order.items.map((item, idx) => (
                <li key={idx}>
                  {item.title} x {item.quantity} (${item.price.toFixed(2)})
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}

export default OrdersPage;
