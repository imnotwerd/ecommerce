import React, { useEffect, useState } from "react";
import API_BASE from "../api";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    quantity: "",
  });
  const [editingId, setEditingId] = useState(null);

  // Load all products on mount
  const loadProducts = () => {
    fetch(`${API_BASE}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Create or Update
  const handleSubmit = () => {
    if (editingId === null) {
      // CREATE
      fetch(`${API_BASE}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
        .then((res) => res.json())
        .then(() => {
          loadProducts();
          setForm({ title: "", description: "", price: "", quantity: "" });
        });
    } else {
      // UPDATE
      fetch(`${API_BASE}/products/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(() => {
        loadProducts();
        setForm({ title: "", description: "", price: "", quantity: "" });
        setEditingId(null);
      });
    }
  };

  // Delete product
  const handleDelete = (id) => {
    fetch(`${API_BASE}/products/${id}`, { method: "DELETE" }).then(() => {
      loadProducts();
    });
  };

  // Load product to form for editing
  const handleEdit = (product) => {
    setEditingId(product.productID);
    setForm({
      title: product.title,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
    });
  };

  return (
    <div>
      <h2>Products Management</h2>

      {/* Form */}
      <div style={{ marginBottom: 20 }}>
        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
        />
        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />
        <input
          name="price"
          placeholder="Price"
          type="number"
          value={form.price}
          onChange={handleChange}
        />
        <input
          name="quantity"
          placeholder="Quantity"
          type="number"
          value={form.quantity}
          onChange={handleChange}
        />

        <button onClick={handleSubmit}>
          {editingId === null ? "Create Product" : "Update Product"}
        </button>
      </div>

      {/* Products List */}
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Description</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p.productID}>
              <td>{p.productID}</td>
              <td>{p.title}</td>
              <td>{p.description}</td>
              <td>{p.price}</td>
              <td>{p.quantity}</td>
              <td>
                <button onClick={() => handleEdit(p)}>Edit</button>
                <button onClick={() => handleDelete(p.productID)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
