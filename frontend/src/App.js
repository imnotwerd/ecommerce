import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProductsView from './views/ProductsView';
import CartView from './views/CartView';
import OrdersView from './views/OrdersView';
import AdminView from './views/AdminView';
import Home from './pages/Home';
import API_BASE from './api';

function App() {
  // Authentication state
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Products state
  const [products, setProducts] = useState([
    {
      productID: 1,
      title: 'Laptop',
      description: 'High-performance laptop for work and gaming',
      price: 999,
      quantity: 10,
      category: 'Electronics',
      images: []
    },
    {
      productID: 2,
      title: 'Headphones',
      description: 'Premium wireless headphones with noise cancellation',
      price: 199,
      quantity: 25,
      category: 'Electronics',
      images: []
    },
    {
      productID: 3,
      title: 'Coffee Maker',
      description: 'Automatic drip coffee maker with programmable timer',
      price: 89,
      quantity: 15,
      category: 'Home',
      images: []
    }
  ]);

  // Cart state
  const [cart, setCart] = useState([]);

  // Orders state
  const [orders, setOrders] = useState([]);

  // Toast message for quick notifications
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Product ID counter
  const [nextProductID, setNextProductID] = useState(4);
  const [nextOrderID, setNextOrderID] = useState(1);

  // Load all products from backend
  const loadProductsFromServer = async () => {
    try {
      const res = await fetch(`${API_BASE}/products`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load products');
      // Map DB products into UI shape; DB may not have category/images
      const mapped = data.map(p => ({
        productID: p.productID,
        title: p.title,
        description: p.description || '',
        price: p.price,
        quantity: p.quantity,
        category: p.category || '',
        images: [],
      }));
      setProducts(mapped);
      // track next ID loosely for guest-created local products if ever needed
      if (mapped.length > 0) {
        const maxId = Math.max(...mapped.map(p => p.productID));
        setNextProductID(maxId + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadCartFromServer = async (userID) => {
    if (!userID) return;
    try {
      const res = await fetch(`${API_BASE}/cart/${userID}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load cart');
      const mapped = data.map(row => ({
        cartID: row.cartID,
        productID: row.productID,
        title: row.title,
        description: '',
        price: row.price,
        quantity: row.quantity,
        category: '',
        images: [],
      }));
      setCart(mapped);
    } catch (e) {
      console.error(e);
    }
  };

  const loadOrdersFromServer = async (userID) => {
    if (!userID) return;
    try {
      const res = await fetch(`${API_BASE}/orders/${userID}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load orders');
      setOrders(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadAllOrdersForAdmin = async () => {
    try {
      const res = await fetch(`${API_BASE}/orders`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load orders');
      setOrders(data);
    } catch (e) {
      console.error(e);
    }
  };

  // Initial load of products
  useEffect(() => {
    loadProductsFromServer();
  }, []);

  // Login success handler (MySQL-backed auth)
  const handleLoginSuccess = async (userData) => {
    const mappedUser = {
      username: userData.name || userData.email,
      role: userData.role || 'Customer',
      id: userData.userID,
      email: userData.email,
      address: userData.address || '',
    };
    setUser(mappedUser);
    setIsAuthenticated(true);
    await loadCartFromServer(mappedUser.id);
    if (mappedUser.role === 'Admin') {
      await loadAllOrdersForAdmin();
    } else {
      await loadOrdersFromServer(mappedUser.id);
    }
  };

  // Product CRUD operations
  const addProduct = (product) => {
    // Admin-created products should be stored in MySQL
    const create = async () => {
      try {
        const payload = {
          title: product.title,
          description: product.description,
          price: product.price,
          quantity: product.quantity,
        };
        const res = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create product');
        await loadProductsFromServer();
      } catch (e) {
        console.error(e);
      }
    };
    create();
  };

  const updateProduct = (productID, updatedProduct) => {
    const update = async () => {
      try {
        const payload = {
          title: updatedProduct.title,
          description: updatedProduct.description,
          price: updatedProduct.price,
          quantity: updatedProduct.quantity,
        };
        const res = await fetch(`${API_BASE}/products/${productID}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update product');
        await loadProductsFromServer();
      } catch (e) {
        console.error(e);
      }
    };
    update();
  };

  const deleteProduct = (productID) => {
    const del = async () => {
      try {
        const res = await fetch(`${API_BASE}/products/${productID}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete product');
        await loadProductsFromServer();
        // Also refresh cart in case that product was in any cart from DB
        if (user?.id) {
          await loadCartFromServer(user.id);
        } else {
          setCart(cart.filter(item => item.productID !== productID));
        }
      } catch (e) {
        console.error(e);
      }
    };
    del();
  };

  // Cart operations
  const addToCart = async (product) => {
    if (user?.id) {
      try {
        await fetch(`${API_BASE}/cart`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userID: user.id,
            productID: product.productID,
            quantity: 1,
          }),
        });
        await loadCartFromServer(user.id);
      } catch (e) {
        console.error(e);
      }
    } else {
      const existingItem = cart.find(item => item.productID === product.productID);
      if (existingItem) {
        setCart(cart.map(item =>
          item.productID === product.productID
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ));
      } else {
        setCart([...cart, { ...product, quantity: 1 }]);
      }
    }
    setToastMessage(`${product.title} added to cart`);
  };

  const updateCartQuantity = async (productID, change) => {
    if (user?.id) {
      const item = cart.find(i => i.productID === productID);
      if (!item) return;
      const newQuantity = item.quantity + change;
      if (newQuantity <= 0) {
        // treat as remove
        await removeFromCart(productID);
        return;
      }
      try {
        await fetch(`${API_BASE}/cart/${item.cartID}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity: newQuantity }),
        });
        await loadCartFromServer(user.id);
      } catch (e) {
        console.error(e);
      }
    } else {
      setCart(cart.map(item => {
        if (item.productID === productID) {
          const newQuantity = item.quantity + change;
          if (newQuantity <= 0) {
            return null;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean));
    }
  };

  const removeFromCart = async (productID) => {
    if (user?.id) {
      const item = cart.find(i => i.productID === productID);
      if (!item) return;
      try {
        await fetch(`${API_BASE}/cart/${item.cartID}`, {
          method: 'DELETE',
        });
        await loadCartFromServer(user.id);
      } catch (e) {
        console.error(e);
      }
    } else {
      setCart(cart.filter(item => item.productID !== productID));
    }
  };

  const clearCart = async () => {
    if (user?.id) {
      try {
        const current = [...cart];
        for (const item of current) {
          await fetch(`${API_BASE}/cart/${item.cartID}`, {
            method: 'DELETE',
          });
        }
        await loadCartFromServer(user.id);
      } catch (e) {
        console.error(e);
      }
    } else {
      setCart([]);
    }
  };

  // Order operations
  const createOrder = async (shippingAddress, itemsToPurchase = cart) => {
    const items = itemsToPurchase.length ? itemsToPurchase : cart;
    if (!items.length) {
      return null;
    }

    // If logged in, persist order in MySQL
    if (user?.id) {
      try {
        const payload = {
          userID: user.id,
          shippingAddress,
          items: items.map(i => ({
            productID: i.productID,
            quantity: i.quantity,
          })),
        };
        const res = await fetch(`${API_BASE}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to place order');
        }
        await loadOrdersFromServer(user.id);
        await loadCartFromServer(user.id);
        return { orderID: data.orderID };
      } catch (e) {
        console.error(e);
        return null;
      }
    }

    // Guest checkout (front-end only)
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const newOrder = {
      orderID: nextOrderID,
      userID: user?.username || 'guest',
      orderDate: new Date().toISOString(),
      status: 'Pending',
      items: [...items],
      totalAmount,
      shippingAddress,
    };
    setOrders([...orders, newOrder]);
    setNextOrderID(nextOrderID + 1);
    setCart(prev =>
      prev.filter(item => !items.some(sel => sel.productID === item.productID))
    );
    return newOrder;
  };

  const updateOrderStatus = (orderID, newStatus) => {
    setOrders(orders.map(order =>
      order.orderID === orderID ? { ...order, status: newStatus } : order
    ));

    // Persist status changes when admin updates order state
    const persist = async () => {
      try {
        await fetch(`${API_BASE}/orders/${orderID}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });
      } catch (e) {
        console.error(e);
      }
    };
    persist();
  };

  const deleteOrder = (orderID) => {
    setOrders(orders.filter(order => order.orderID !== orderID));
  };

  const cancelOrder = (orderID) => {
    setOrders(orders.map(order =>
      order.orderID === orderID ? { ...order, status: 'Cancelled' } : order
    ));
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    try {
      window.localStorage.removeItem('user');
    } catch {
      // ignore if localStorage unavailable
    }
  };

  // Get cart item count
  const getCartItemCount = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Navbar 
          isAuthenticated={isAuthenticated}
          user={user}
          cartItemCount={getCartItemCount()}
          onLogout={logout}
        />
        <Routes>
          <Route path="/login" element={<Navigate to="/" />} />
          <Route path="/products" element={
            isAuthenticated && user?.role === 'Admin' ? (
              <Navigate to="/admin" />
            ) : (
              <ProductsView 
                products={products}
                onAddToCart={addToCart}
              />
            )
          } />
          <Route path="/cart" element={
            isAuthenticated && user?.role === 'Admin' ? (
              <Navigate to="/admin" />
            ) : (
              <CartView 
                cart={cart}
                user={user}
                onUpdateQuantity={updateCartQuantity}
                onRemove={removeFromCart}
                onClear={clearCart}
                onCreateOrder={createOrder}
                isAuthenticated={isAuthenticated}
              />
            )
          } />
          <Route path="/orders" element={
            isAuthenticated ? 
            <OrdersView 
              orders={orders}
              user={user}
              onCancelOrder={cancelOrder}
            /> : 
            <Navigate to="/login" />
          } />
          <Route path="/admin" element={
            isAuthenticated && user?.role === 'Admin' ?
            <AdminView 
              products={products}
              orders={orders}
              onAddProduct={addProduct}
              onUpdateProduct={updateProduct}
              onDeleteProduct={deleteProduct}
              onUpdateOrderStatus={updateOrderStatus}
              onDeleteOrder={deleteOrder}
            /> :
            <Navigate to="/login" />
          } />
          <Route path="/" element={<Home onLoginSuccess={handleLoginSuccess} />} />
        </Routes>
        {toastMessage && (
          <div className="fixed top-4 right-4 bg-gray-900 text-white px-4 py-2 rounded shadow-lg">
            {toastMessage}
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;
