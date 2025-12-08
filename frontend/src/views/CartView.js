import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Plus, Minus, Trash2, Package, MapPin } from 'lucide-react';

const CartView = ({ cart, user, onUpdateQuantity, onRemove, onClear, onCreateOrder, isAuthenticated, onShowToast }) => {
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedIds, setSelectedIds] = useState(cart.map(item => item.productID));
  const navigate = useNavigate();

  useEffect(() => {
    setSelectedIds(prev => {
      const existing = prev.filter(id => cart.some(item => item.productID === id));
      const newlyAdded = cart
        .filter(item => !existing.includes(item.productID))
        .map(item => item.productID);
      return [...existing, ...newlyAdded];
    });
  }, [cart]);

  useEffect(() => {
    if (user?.address && !shippingAddress) {
      setShippingAddress(user.address);
    }
  }, [user, shippingAddress]);

  const toggleSelect = (productID) => {
    setSelectedIds(prev =>
      prev.includes(productID)
        ? prev.filter(id => id !== productID)
        : [...prev, productID]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === cart.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cart.map(item => item.productID));
    }
  };

  const selectedItems = cart.filter(item => selectedIds.includes(item.productID));
  const totalAmount = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      onShowToast && onShowToast('Please select at least one item to checkout', 'error');
      return;
    }
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setShowCheckout(true);
  };

  const handlePlaceOrder = async () => {
    if (selectedItems.length === 0) {
      onShowToast && onShowToast('Please select at least one item to checkout', 'error');
      return;
    }
    if (!shippingAddress.trim()) {
      onShowToast && onShowToast('Please enter a shipping address', 'error');
      return;
    }
    
    const order = await onCreateOrder(shippingAddress, selectedItems);
    if (!order) {
      onShowToast && onShowToast('Unable to create order. Please try again.', 'error');
      return;
    }
    onShowToast && onShowToast(`Order placed successfully! Order ID: ${order.orderID}`, 'success');
    setShowCheckout(false);
    setShippingAddress('');
    navigate('/orders');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <ShoppingCart className="mx-auto h-16 w-16 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">Your cart is empty</h3>
          <p className="mt-2 text-sm text-gray-500">
            Start shopping to add items to your cart.
          </p>
          <button
            onClick={() => navigate('/products')}
            className="mt-6 bg-primary text-white px-6 py-2 rounded-md hover:bg-blue-600 transition"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
        <div className="flex items-center space-x-4 text-sm">
          <button
            onClick={toggleSelectAll}
            className="text-gray-700 hover:text-primary"
          >
            {selectedIds.length === cart.length ? 'Deselect All' : 'Select All'}
          </button>
          <button
            onClick={onClear}
            className="text-red-600 hover:text-red-700 font-medium"
          >
            Clear Cart
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div
              key={item.productID}
              className={`bg-white rounded-lg shadow-md p-4 flex flex-col sm:flex-row gap-4 ${!selectedIds.includes(item.productID) ? 'opacity-75' : ''}`}
            >
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.productID)}
                  onChange={() => toggleSelect(item.productID)}
                  className="w-5 h-5 text-primary focus:ring-primary mr-3"
                />
              </div>
              <div className="bg-gray-100 w-full sm:w-24 h-24 flex items-center justify-center rounded flex-shrink-0">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                <p className="text-lg font-bold text-gray-900">${item.price}</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 border rounded-md">
                  <button
                    onClick={() => onUpdateQuantity(item.productID, -1)}
                    className="p-2 hover:bg-gray-100 transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 py-2 font-medium">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.productID, 1)}
                    className="p-2 hover:bg-gray-100 transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
                
                <button
                  onClick={() => onRemove(item.productID)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Selected Items ({itemCount})</span>
                <span className="text-gray-900">${totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="text-gray-900">Free</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-lg font-bold text-primary">${totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {showCheckout ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shipping Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <textarea
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      rows="3"
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                      placeholder="Enter your shipping address"
                    />
                  </div>
                </div>
                <button
                  onClick={handlePlaceOrder}
                  className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600 transition font-medium"
                >
                  Place Order
                </button>
                <button
                  onClick={() => setShowCheckout(false)}
                  className="w-full bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={handleCheckout}
                disabled={selectedItems.length === 0}
                className={`w-full py-2 px-4 rounded-md font-medium transition ${
                  selectedItems.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-primary text-white hover:bg-blue-600'
                }`}
              >
                {selectedItems.length === 0
                  ? 'Select items to checkout'
                  : isAuthenticated
                    ? 'Proceed to Checkout'
                    : 'Login to Checkout'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartView;



