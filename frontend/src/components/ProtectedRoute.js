import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ adminOnly = false, children }) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return <Navigate to="/" />; // redirect to Home if not logged in

  if (adminOnly && user.role !== "Admin") return <Navigate to="/products" />; // non-admin blocked

  return children;
}
