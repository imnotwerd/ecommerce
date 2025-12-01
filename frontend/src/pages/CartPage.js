import React from "react";
import Cart from "../components/Cart";

export default function CartPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const userID = user?.userID;

  // If user is not logged in, show message
  if (!userID) {
    return <p>Please login to see your cart.</p>;
  }

  return <Cart userID={userID} />;
}
