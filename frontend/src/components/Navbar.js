import { Link } from 'react-router-dom';
import { ShoppingCart, Package, LogOut, User } from 'lucide-react';

const Navbar = ({ isAuthenticated, user, cartItemCount, onLogout }) => {
  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link
            to={user?.role === 'Admin' ? '/admin' : '/products'}
            className="flex items-center space-x-2 text-primary hover:text-blue-600"
          >
            <Package className="w-6 h-6" />
            <span className="text-xl font-bold">E-Commerce</span>
          </Link>

          <div className="flex items-center space-x-4">
            {/* Customer nav (no Products/Cart for Admin) */}
            {(!isAuthenticated || user?.role !== 'Admin') && (
              <>
                <Link
                  to="/products"
                  className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Products
                </Link>

                <Link
                  to="/cart"
                  className="relative text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  <div className="flex items-center space-x-1">
                    <ShoppingCart className="w-5 h-5" />
                    {cartItemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </div>
                </Link>
              </>
            )}

            {isAuthenticated ? (
              <>
                {/* Customers see Orders; admins handle orders in Admin page */}
                {user?.role !== 'Admin' && (
                  <Link
                    to="/orders"
                    className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition"
                  >
                    Orders
                  </Link>
                )}

                <div className="flex items-center space-x-2 text-gray-700">
                  <User className="w-4 h-4" />
                  <span className="text-sm">{user?.username}</span>
                  <span className="text-xs text-gray-500">({user?.role})</span>
                </div>

                <button
                  onClick={onLogout}
                  className="flex items-center space-x-1 text-gray-700 hover:text-red-600 px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>

                {/* ✅ Only non-admin users can see / use My Profile */}
                {user?.role !== 'Admin' && (
                  <Link
                    to="/profile"
                    className="text-sm font-medium text-gray-700 hover:text-primary"
                  >
                    My Profile
                  </Link>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-600 transition"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
