import React, { useEffect, useState } from "react";
import API_BASE from "../api";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    userID: "",
    status: "Pending",
    shippingAddress: "",
  });
  const [editingId, setEditingId] = useState(null);

  // Load all orders
  const loadOrders = () => {
    fetch(`${API_BASE}/orders`)
      .then((res) => res.json())
      .then((data) => setOrders(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Update order status or create new order
  const handleSubmit = () => {
    if (editingId === null) {
      // CREATE
      fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
        .then((res) => res.json())
        .then(() => {
          loadOrders();
          setForm({ userID: "", status: "Pending", shippingAddress: "" });
        });
    } else {
      // UPDATE
      fetch(`${API_BASE}/orders/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(() => {
        loadOrders();
        setForm({ userID: "", status: "Pending", shippingAddress: "" });
        setEditingId(null);
      });
    }
  };

  // Delete order
  const handleDelete = (id) => {
    fetch(`${API_BASE}/orders/${id}`, { method: "DELETE" }).then(() => {
      loadOrders();
    });
  };

  // Load order for editing
  const handleEdit = (order) => {
    setEditingId(order.orderID);
    setForm({
      userID: order.userID,
      status: order.status,
      shippingAddress: order.shippingAddress,
    });
  };

  return (
    <div>
      <h2>Orders Management</h2>

      {/* Form */}
      <div style={{ marginBottom: 20 }}>
        <input
          name="userID"
          placeholder="User ID"
          value={form.userID}
          onChange={handleChange}
        />
        <input
          name="shippingAddress"
          placeholder="Shipping Address"
          value={form.shippingAddress}
          onChange={handleChange}
        />
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="Pending">Pending</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button onClick={handleSubmit}>
          {editingId === null ? "Create Order" : "Update Order"}
        </button>
      </div>

      {/* Orders List */}
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>User ID</th>
            <th>Status</th>
            <th>Shipping Address</th>
            <th>Total Amount</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((o) => (
            <tr key={o.orderID}>
              <td>{o.orderID}</td>
              <td>{o.userID}</td>
              <td>{o.status}</td>
              <td>{o.shippingAddress}</td>
              <td>{o.totalAmount}</td>
              <td>
                <button onClick={() => handleEdit(o)}>Edit</button>
                <button onClick={() => handleDelete(o.orderID)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
