import React, { useEffect, useState } from "react";
import API_BASE from "../api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    phoneNumber: "",
    role: "Customer",
  });
  const [editingId, setEditingId] = useState(null);

  // Load all users on mount
  const loadUsers = () => {
    fetch(`${API_BASE}/users`)
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Create or Update
  const handleSubmit = () => {
    if (editingId === null) {
      // CREATE
      fetch(`${API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
        .then((res) => res.json())
        .then(() => {
          loadUsers();
          setForm({
            name: "",
            email: "",
            password: "",
            address: "",
            phoneNumber: "",
            role: "Customer",
          });
        });
    } else {
      // UPDATE
      fetch(`${API_BASE}/users/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(() => {
        loadUsers();
        setForm({
          name: "",
          email: "",
          password: "",
          address: "",
          phoneNumber: "",
          role: "Customer",
        });
        setEditingId(null);
      });
    }
  };

  // Delete user
  const handleDelete = (id) => {
    fetch(`${API_BASE}/users/${id}`, { method: "DELETE" }).then(() => {
      loadUsers();
    });
  };

  // Load user to form for editing
  const handleEdit = (user) => {
    setEditingId(user.userID);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      address: user.address,
      phoneNumber: user.phoneNumber,
      role: user.role,
    });
  };

  return (
    <div>
      <h2>Users Management</h2>

      {/* Form */}
      <div style={{ marginBottom: 20 }}>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />
        <input
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={handleChange}
        />
        <input
          name="phoneNumber"
          placeholder="Phone Number"
          value={form.phoneNumber}
          onChange={handleChange}
        />
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="Customer">Customer</option>
          <option value="Admin">Admin</option>
        </select>

        <button onClick={handleSubmit}>
          {editingId === null ? "Create User" : "Update User"}
        </button>
      </div>

      {/* Users List */}
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Address</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u.userID}>
              <td>{u.userID}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.address}</td>
              <td>{u.phoneNumber}</td>
              <td>{u.role}</td>
              <td>
                <button onClick={() => handleEdit(u)}>Edit</button>
                <button onClick={() => handleDelete(u.userID)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
