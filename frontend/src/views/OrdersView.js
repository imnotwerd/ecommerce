import { useMemo } from 'react';
import { Package, Calendar, MapPin, DollarSign } from 'lucide-react';

import { useEffect } from 'react';

const OrdersView = ({ orders, user, onCancelOrder, onRefreshOrders, onShowToast }) => {
  // Filter orders for current user
  const userOrders = useMemo(() => {
    if (user?.role === 'Admin') {
      return orders;
    }
    // Support both numeric userID (from backend) and username (legacy/local)
    const userKey = user?.id ?? user?.username;
    return orders.filter(order => String(order.userID) === String(userKey));
  }, [orders, user]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      case 'Shipped':
        return 'bg-blue-100 text-blue-800';
      case 'Processing':
        return 'bg-purple-100 text-purple-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canCancel = (order) => {
    if (!onCancelOrder) return false;
    return order.status !== 'Cancelled' && order.status !== 'Delivered';
  };

  // Always refresh orders when entering this view (for up-to-date statuses)
  useEffect(() => {
    if (user?.id && onRefreshOrders) {
      onRefreshOrders(user.id);
    }
  }, [user, onRefreshOrders]);

  const handleCancel = (orderID) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      onCancelOrder(orderID);
      onShowToast && onShowToast('Order cancellation requested', 'success');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (userOrders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <Package className="mx-auto h-16 w-16 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No orders yet</h3>
          <p className="mt-2 text-sm text-gray-500">
            Your order history will appear here once you place an order.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Order History</h1>
      
      <div className="space-y-4">
        {userOrders.map(order => (
          <div
            key={order.orderID}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
              <div className="flex items-center space-x-4 mb-2 sm:mb-0">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Order #{order.orderID}
                  </h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(order.orderDate)}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
                <div className="flex items-center space-x-1 text-lg font-bold text-primary">
                  <DollarSign className="w-5 h-5" />
                  <span>{Number(order.totalAmount || 0).toFixed(2)}</span>
                </div>
                {canCancel(order) && (
                  <button
                    onClick={() => handleCancel(order.orderID)}
                    className="text-red-600 hover:text-red-700 text-sm font-semibold"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="mb-4">
                <div className="flex items-start space-x-2 text-sm text-gray-600 mb-2">
                  <MapPin className="w-4 h-4 mt-0.5" />
                  <span className="font-medium">Shipping Address:</span>
                </div>
                <p className="text-sm text-gray-700 ml-6">{order.shippingAddress}</p>
                {order.cancelReason && (
                  <p className="text-xs text-red-600 ml-6 mt-2">
                    Cancellation reason: {order.cancelReason}
                  </p>
                )}
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Items:</h4>
                <div className="space-y-2">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-3 rounded"
                    >
                      <div className="flex items-center space-x-3">
                        <Package className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{item.title}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity} × ${item.price}</p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrdersView;



