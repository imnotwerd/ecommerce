import React, { useEffect, useState } from "react";
import API_BASE from "../api";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
  });
  const [editingId, setEditingId] = useState(null);

  // Load all categories
  const loadCategories = () => {
    fetch(`${API_BASE}/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Create or Update category
  const handleSubmit = () => {
    if (editingId === null) {
      // CREATE
      fetch(`${API_BASE}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
        .then((res) => res.json())
        .then(() => {
          loadCategories();
          setForm({ name: "", description: "" });
        });
    } else {
      // UPDATE
      fetch(`${API_BASE}/categories/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(() => {
        loadCategories();
        setForm({ name: "", description: "" });
        setEditingId(null);
      });
    }
  };

  // Delete category
  const handleDelete = (id) => {
    fetch(`${API_BASE}/categories/${id}`, { method: "DELETE" }).then(() => {
      loadCategories();
    });
  };

  // Load category for editing
  const handleEdit = (category) => {
    setEditingId(category.categoryID);
    setForm({
      name: category.name,
      description: category.description,
    });
  };

  return (
    <div>
      <h2>Categories Management</h2>

      {/* Form */}
      <div style={{ marginBottom: 20 }}>
        <input
          name="name"
          placeholder="Category Name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />
        <button onClick={handleSubmit}>
          {editingId === null ? "Create Category" : "Update Category"}
        </button>
      </div>

      {/* Categories List */}
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {categories.map((c) => (
            <tr key={c.categoryID}>
              <td>{c.categoryID}</td>
              <td>{c.name}</td>
              <td>{c.description}</td>
              <td>
                <button onClick={() => handleEdit(c)}>Edit</button>
                <button onClick={() => handleDelete(c.categoryID)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
