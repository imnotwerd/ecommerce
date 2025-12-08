import { useState, useEffect } from "react";
import API_BASE from "../api";

const ProfileView = ({ user, onUpdateUser, onShowToast }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    street: "",
    barangay: "",
    city: "",
    province: "",
    postalCode: "",
    country: "Philippines",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const validatePassword = (password) => {
    if (!password || password.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (!/[A-Z]/.test(password)) {
      return "Password must contain at least one uppercase letter.";
    }
    if (!/[a-z]/.test(password)) {
      return "Password must contain at least one lowercase letter.";
    }
    if (!/[0-9]/.test(password)) {
      return "Password must contain at least one digit.";
    }
    if (!/[!@#$%^&*(),.?\":{}|<>_\-]/.test(password)) {
      return "Password must contain at least one special character.";
    }
    if (/\s/.test(password)) {
      return "Password must not contain spaces.";
    }
    return null;
  };

  // Load user data from backend
  useEffect(() => {
    if (!user?.id) return;

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE}/users/${user.id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load profile");

        const rawAddress = data.address || "";
        const parts = rawAddress
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean);

        // expect: [street, 'Brgy. X', city, province, postal, country]
        const [
          street = "",
          barangayPart = "",
          city = "",
          province = "",
          postalCode = "",
          country = "Philippines",
        ] = parts;

        let barangay = "";
        const bp = barangayPart.toLowerCase();
        if (bp.startsWith("brgy")) {
          barangay = barangayPart.split(" ").slice(1).join(" ").trim();
        } else if (bp.startsWith("barangay")) {
          barangay = barangayPart.split(" ").slice(1).join(" ").trim();
        } else {
          barangay = barangayPart;
        }

        setForm({
          name: data.name || "",
          email: data.email || "",
          street,
          barangay,
          city,
          province,
          postalCode,
          country: country || "Philippines",
          phoneNumber: data.phoneNumber || "",
          password: "",
          confirmPassword: "",
        });
      } catch (err) {
        console.error(err);
        onShowToast?.("Failed to load profile", "error");
      }
    };

    fetchProfile();
  }, [user, onShowToast]);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id) return;

    if (user.role === "Admin") {
      onShowToast?.("Admin accounts cannot update profile here.", "error");
      return;
    }

    if (!form.name || !form.email) {
      onShowToast?.("Name and email are required.", "error");
      return;
    }

    if (!form.street || !form.barangay || !form.city || !form.province) {
      onShowToast?.(
        "Please fill in Street, Barangay, City, and Province for your address.",
        "error"
      );
      return;
    }

    if (form.password || form.confirmPassword) {
      if (form.password !== form.confirmPassword) {
        onShowToast?.("Passwords do not match", "error");
        return;
      }
      const pwdErr = validatePassword(form.password);
      if (pwdErr) {
        onShowToast?.(pwdErr, "error");
        return;
      }
    }

    setLoading(true);
    try {
      const addressParts = [
        form.street.trim(),
        form.barangay ? `Brgy. ${form.barangay.trim()}` : "",
        form.city.trim(),
        form.province.trim(),
        form.postalCode.trim(),
        form.country.trim(),
      ].filter(Boolean);

      const fullAddress = addressParts.join(", ");

      const payload = {
        name: form.name,
        email: form.email,
        address: fullAddress,
        phoneNumber: form.phoneNumber,
      };

      if (form.password.trim() !== "") {
        payload.password = form.password;
      }

      const res = await fetch(`${API_BASE}/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile");

      onUpdateUser?.({
        ...user,
        username: form.name,
        name: form.name,
        email: form.email,
        address: fullAddress,
        phoneNumber: form.phoneNumber,
      });

      onShowToast?.("Profile updated successfully", "success");
      setForm((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
      }));
    } catch (err) {
      console.error(err);
      onShowToast?.(err.message || "Failed to update profile", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <p className="text-gray-700">You need to log in to view your profile.</p>
      </div>
    );
  }

  if (user.role === "Admin") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">My Profile</h1>
        <p className="text-gray-700">
          Admin accounts cannot update profile details here. Please use the
          admin panel instead.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Profile</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-white p-6 rounded-lg shadow"
      >
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="Your name"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email *
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="you@example.com"
            required
          />
        </div>

        {/* Structured Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Shipping Address
          </label>
          <div className="space-y-2">
            <input
              type="text"
              value={form.street}
              onChange={(e) => handleChange("street", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="House No. / Street *"
            />
            <input
              type="text"
              value={form.barangay}
              onChange={(e) => handleChange("barangay", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Barangay *"
            />
            <input
              type="text"
              value={form.city}
              onChange={(e) => handleChange("city", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="City / Municipality *"
            />
            <input
              type="text"
              value={form.province}
              onChange={(e) => handleChange("province", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Province *"
            />
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => handleChange("postalCode", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Postal Code (optional)"
            />
            <input
              type="text"
              value={form.country}
              onChange={(e) => handleChange("country", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Country"
            />
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="text"
            value={form.phoneNumber}
            onChange={(e) => handleChange("phoneNumber", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="e.g., +63 9xx xxx xxxx"
          />
        </div>

        {/* Password change (optional) */}
        <div className="border-t pt-4 mt-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Change Password (optional)
          </h2>
          <p className="text-xs text-gray-500 mb-3">
            Leave these fields empty if you don&apos;t want to change your
            password.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="••••••••"
              />
              <p className="text-[11px] text-gray-500 mt-1">
                8+ chars, A–z, number, symbol, no spaces.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) =>
                  handleChange("confirmPassword", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 rounded-md text-white ${
              loading ? "bg-gray-400 cursor-not-allowed" : "bg-primary hover:bg-blue-600"
            }`}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileView;
