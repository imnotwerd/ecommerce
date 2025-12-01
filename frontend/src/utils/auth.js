// src/utils/auth.js
export const logout = () => {
  // Remove user info from localStorage
  localStorage.removeItem('user');

  // Redirect to home page
  window.location.href = '/'; // sends user to homepage
};
