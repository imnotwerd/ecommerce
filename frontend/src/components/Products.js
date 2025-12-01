import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../api";

function Products() {
  const [products, setProducts] = useState([]);
  const user = JSON.parse(localStorage.getItem("user")); // logged-in user
  const userID = user?.userID;
  const navigate = useNavigate();

  const [cartQty, setCartQty] = useState({}); // track qty for each product

  useEffect(() => {
    fetch(`${API_BASE}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));
  }, []);

  const handleAddToCart = (productID) => {
    if (!userID) return alert("Please login first");

    const quantity = cartQty[productID] || 1;

    fetch(`${API_BASE}/cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userID, productID, quantity }),
    })
      .then((res) => res.json())
      .then((data) => {
        alert("Added to cart!");
        setCartQty({ ...cartQty, [productID]: 1 }); // reset input
      })
      .catch((err) => console.error(err));
  };

  const handleQtyChange = (productID, value) => {
    setCartQty({ ...cartQty, [productID]: Number(value) });
  };

  return (
    <div style={{ maxWidth: "800px", margin: "50px auto" }}>
      <h1>Products</h1>

      <button
        style={{ marginBottom: "20px", padding: "10px 15px" }}
        onClick={() => navigate("/cart")}
      >
        View Cart
      </button>

      {products.map((p) => (
        <div
          key={p.productID}
          style={{ border: "1px solid #ccc", padding: 10, marginBottom: 10 }}
        >
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <p>Price: ${p.price}</p>
          <p>Qty available: {p.quantity}</p>

          <input
            type="number"
            min="1"
            value={cartQty[p.productID] || 1}
            onChange={(e) => handleQtyChange(p.productID, e.target.value)}
            style={{ width: 50 }}
          />
          <button
            onClick={() => handleAddToCart(p.productID)}
            style={{ marginLeft: 10 }}
          >
            Add to Cart
          </button>
        </div>
      ))}
    </div>
  );
}

export default Products;
