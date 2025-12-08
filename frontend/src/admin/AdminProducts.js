import React, { useEffect, useState } from "react";
import API_BASE from "../api";

// If API_BASE is like "http://localhost:5000/api"
const API_ROOT = API_BASE.replace(/\/api\/?$/, "");

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    quantity: "",
    image: null,
  });
  const [editingId, setEditingId] = useState(null);

  const loadProducts = () => {
    fetch(`${API_BASE}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error("Error loading products:", err));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImage = (e) => {
    setForm({ ...form, image: e.target.files[0] });
  };

  const handleSubmit = async () => {
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("quantity", form.quantity);

      if (form.image) {
        fd.append("image", form.image); // must match upload.single("image")
      }

      const method = editingId ? "PUT" : "POST";
      const url = editingId
        ? `${API_BASE}/products/${editingId}`
        : `${API_BASE}/products`;

      const res = await fetch(url, { method, body: fd });
      const data = await res.json();

      if (!res.ok) {
        console.error("Error saving product:", data);
        alert(data.error || data.message || "Failed to save product");
        return;
      }

      loadProducts();
      setForm({
        title: "",
        description: "",
        price: "",
        quantity: "",
        image: null,
      });
      setEditingId(null);
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("Unexpected error while saving product");
    }
  };

  const handleDelete = (id) => {
    fetch(`${API_BASE}/products/${id}`, { method: "DELETE" })
      .then((res) => res.json())
      .then((data) => {
        if (!data || data.error) {
          console.error("Error deleting product:", data);
          alert(data.error || data.message || "Failed to delete product");
          return;
        }
        loadProducts();
      })
      .catch((err) => console.error("Error deleting product:", err));
  };

  const handleEdit = (product) => {
    setEditingId(product.productID);
    setForm({
      title: product.title,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      image: null,
    });
  };

  return (
    <div>
      <h2>Products Management</h2>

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

        <input type="file" accept="image/*" onChange={handleImage} />

        <button onClick={handleSubmit}>
          {editingId === null ? "Create Product" : "Update Product"}
        </button>
      </div>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th>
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

              <td>
                {p.imageUrl ? (
                  <img
                    src={`${API_ROOT}${p.imageUrl}`} // http://localhost:5000 + /uploads/xxx.png
                    width="60"
                    alt={p.title}
                  />
                ) : (
                  "No Image"
                )}
              </td>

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
