import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminProducts from "./AdminProducts";
import AdminCategories from "./AdminCategories";
import AdminUsers from "./AdminUsers";
import AdminOrders from "./AdminOrders";

export default function AdminDashboard() {
  const [tab, setTab] = useState("products");
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("Please login first!");
      navigate("/login");
    } else if (user.role !== "Admin") {
      alert("Access denied! Admins only.");
      navigate("/"); // redirect non-admins to home
    }
  }, [navigate]);

  return (
    <div style={{ padding: 20 }}>
      <h1>Admin Dashboard</h1>

      {/* Navigation Tabs */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button onClick={() => setTab("products")}>Products</button>
        <button onClick={() => setTab("categories")}>Categories</button>
        <button onClick={() => setTab("users")}>Users</button>
        <button onClick={() => setTab("orders")}>Orders</button>
      </div>

      {/* Show selected tab */}
      {tab === "products" && <AdminProducts />}
      {tab === "categories" && <AdminCategories />}
      {tab === "users" && <AdminUsers />}
      {tab === "orders" && <AdminOrders />}
    </div>
  );
}
