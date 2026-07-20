import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../api';

const TopBar = ({ onSearch }) => {
  const [showModal, setShowModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState(false);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [shippingAddress, setShippingAddress] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [userPhone, setUserPhone] = useState(localStorage.getItem('userPhone') || '+91 9876543210');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg('');
    }, 3500);
  };

  const fetchUserOrders = async () => {
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) return;
    setLoadingOrders(true);
    setShowOrdersModal(true);
    try {
      const res = await fetch(`${API_URL}/order/user-orders/${userEmail}`);
      const data = await res.json();
      if (res.ok && data.orders) {
        setMyOrders(data.orders);
      } else {
        setMyOrders([]);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setMyOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) return;

    setIsUpdatingProfile(true);
    try {
      const res = await fetch(`${API_URL}/user/profile/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          username: username || userEmail.split('@')[0],
          phone: userPhone
        })
      });

      const data = await res.json();
      if (res.ok && data.success !== false) {
        localStorage.setItem('userPhone', userPhone);
        showToast('🎉 Profile & Phone updated successfully!');
        setShowProfileModal(false);
      } else {
        showToast(data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      localStorage.setItem('userPhone', userPhone);
      showToast('🎉 Profile saved locally!');
      setShowProfileModal(false);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('userEmail');
    const savedToken = localStorage.getItem('userToken');
    if (savedUser && savedToken) {
      setUser(savedUser);
    } else {
      setUser(null);
    }
  }, []);

  const calculateCart = () => {
    const savedCart = localStorage.getItem('tastyGoCart');
    if (savedCart) {
      try {
        const cartObj = JSON.parse(savedCart);
        const items = Object.values(cartObj);
        setCartItems(items);
        const total = items.reduce((acc, curr) => acc + (curr.qty || 0), 0);
        setCartCount(total);
      } catch (e) {
        setCartItems([]);
        setCartCount(0);
      }
    } else {
      setCartItems([]);
      setCartCount(0);
    }
  };

  useEffect(() => {
    calculateCart();
    const handleOpenAuth = () => {
      setShowModal(true);
    };
    window.addEventListener('cartUpdated', calculateCart);
    window.addEventListener('openAuthModal', handleOpenAuth);
    return () => {
      window.removeEventListener('cartUpdated', calculateCart);
      window.removeEventListener('openAuthModal', handleOpenAuth);
    };
  }, []);

  const updateCartState = (newCartObj) => {
    localStorage.setItem('tastyGoCart', JSON.stringify(newCartObj));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleQtyChange = (item, delta) => {
    const savedCart = localStorage.getItem('tastyGoCart');
    if (!savedCart) return;
    try {
      const cartObj = JSON.parse(savedCart);
      const currentQty = cartObj[item._id]?.qty || 0;
      const newQty = currentQty + delta;
      if (newQty <= 0) {
        delete cartObj[item._id];
      } else {
        cartObj[item._id].qty = newQty;
      }
      updateCartState(cartObj);
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearCart = () => {
    localStorage.removeItem('tastyGoCart');
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    const userEmail = localStorage.getItem('userEmail');
    const userToken = localStorage.getItem('userToken');
    const isLoggedIn = Boolean(userEmail || userToken || user);

    if (!isLoggedIn) {
      setShowCartModal(false);
      setShowModal(true);
      return;
    }

    setShowCartModal(false);
    setShowPaymentModal(true);
  };

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    const userEmail = localStorage.getItem('userEmail');
    const userToken = localStorage.getItem('userToken');

    setIsProcessingPayment(true);

    const calculatedPaymentStatus = paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Completed';

    const sanitizedItems = cartItems.map(item => ({
      _id: item._id,
      productName: item.productName || item.name || 'Food Item',
      price: Number(item.price || 0),
      qty: Number(item.qty || 1),
      image: (item.image && typeof item.image === 'string' && !item.image.startsWith('data:')) ? item.image : ''
    }));

    try {
      const response = await fetch(`${API_URL}/order/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
        },
        body: JSON.stringify({
          email: userEmail,
          items: sanitizedItems,
          totalAmount: totalBill,
          shippingAddress: shippingAddress,
          paymentMethod: paymentMethod,
          paymentStatus: calculatedPaymentStatus
        })
      });

      const data = await response.json();
      if (response.ok && data.success !== false) {
        handleClearCart();
        setShowPaymentModal(false);
        setOrderPlacedSuccess(true);
        setShowCartModal(true);
        showToast('🎉 Order Placed Successfully!');
      } else {
        showToast(data.message || 'Failed to place order');
      }
    } catch (error) {
      console.error(error);
      showToast('Network error placing order. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isRegister ? '/user/register' : '/user/login';
    const payload = isRegister ? { username, email, password } : { email, password };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success !== false) {
        if (isRegister) {
          showToast('🎉 Account registered successfully! Please log in now.');
          setIsRegister(false); // Switch view to Login mode
          setPassword(''); // Reset password for user to enter and login
        } else {
          showToast('👋 Welcome back! Logged in successfully.');
          if (data.token) {
            localStorage.setItem('userToken', data.token);
          }
          const loggedEmail = data.user?.email || email;
          localStorage.setItem('userEmail', loggedEmail);
          setUser(loggedEmail);
          setShowModal(false);
          setUsername('');
          setPassword('');

          // Directly redirect to Payment Methods Modal if cart has items!
          const savedCart = localStorage.getItem('tastyGoCart');
          if (savedCart) {
            try {
              const parsed = JSON.parse(savedCart);
              if (Object.keys(parsed).length > 0) {
                setShowPaymentModal(true);
                return;
              }
            } catch (e) {}
          }
          setShowCartModal(true);
        }
      } else {
        showToast(data.message || 'Authentication failed');
      }
    } catch (error) {
      console.error(error);
      showToast('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userEmail');
    setUser(null);
    showToast('👋 Logged out successfully');
  };

  const totalBill = cartItems.reduce((acc, item) => acc + (Number(item.price || 0) * (item.qty || 0)), 0);

  return (
    <>
      <section className="topBarSection">
        <div className="companyTitle">
          <Link to="/" className="link">
            <h2 style={{ color: '#fc8019', margin: 0, fontWeight: 800 }}>TastyGo</h2>
          </Link>
        </div>

        <div className="searchBar" style={{ position: 'relative' }}>
          <span className="searchIcon">🔍</span>
          <input
            type="text"
            placeholder="Search for restaurants, cuisines..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              onSearch && onSearch(e.target.value);
            }}
            style={{ paddingRight: searchQuery ? '38px' : '18px' }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSearch && onSearch('');
              }}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: '#cbd5e1',
                border: 'none',
                borderRadius: '50%',
                width: '22px',
                height: '22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#1e293b',
                fontSize: '0.75rem',
                fontWeight: 800,
                transition: 'all 0.2s ease'
              }}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="userAuth" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div 
            className="cartBadgeHeader" 
            onClick={() => setShowCartModal(true)}
            style={{ cursor: 'pointer' }}
          >
            🛒 Cart ({cartCount})
          </div>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                onClick={fetchUserOrders}
                style={{
                  padding: '6px 14px',
                  background: '#fff0e5',
                  color: '#fc8019',
                  border: '1.5px solid #fc8019',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.88rem'
                }}
              >
                📦 My Orders
              </button>
              <button
                onClick={() => setShowProfileModal(true)}
                title="Click to view profile & logout"
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: '#fff0e5',
                  border: '1.5px solid #fc8019',
                  color: '#fc8019',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  transition: 'all 0.2s ease',
                  padding: 0
                }}
              >
                👤
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowModal(true)}
              style={{
                padding: '8px 18px',
                background: '#fc8019',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.95rem'
              }}
            >
              Login / SignUp
            </button>
          )}
        </div>
      </section>

      {/* Cart Modal Drawer */}
      {showCartModal && (
        <div className="authModalOverlay" onClick={() => { setShowCartModal(false); setOrderPlacedSuccess(false); }}>
          <div className="authModalCard cartModalCard" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>🛒 {orderPlacedSuccess ? 'Order Confirmation' : `Your TastyGo Cart (${cartCount})`}</h3>
              <button className="closeBtn" onClick={() => { setShowCartModal(false); setOrderPlacedSuccess(false); }}>✕</button>
            </div>

            {orderPlacedSuccess ? (
              <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '15px' }}>🎉</div>
                <h3 style={{ margin: '0 0 25px 0', color: '#10b981', fontSize: '1.5rem', fontWeight: 800 }}>
                  Order Placed Successfully!
                </h3>
                <button
                  onClick={() => { setOrderPlacedSuccess(false); setShowCartModal(false); }}
                  className="submitAuthBtn"
                  style={{ width: '100%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                >
                  Done
                </button>
              </div>
            ) : cartItems.length > 0 ? (
              <div className="cartContent">
                <div className="cartItemsList">
                  {cartItems.map((item) => (
                    <div className="cartItemRow" key={item._id}>
                      <div className="cartItemInfo">
                        <strong>{item.productName}</strong>
                        <span className="cartItemPrice">₹{item.price} x {item.qty} = ₹{item.price * item.qty}</span>
                      </div>
                      <div className="qtyControlBox" style={{ margin: 0 }}>
                        <button className="qtyBtn" onClick={() => handleQtyChange(item, -1)}>-</button>
                        <span className="qtyValue">{item.qty}</span>
                        <button className="qtyBtn" onClick={() => handleQtyChange(item, 1)}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cartFooter">
                  <div className="billTotalRow">
                    <span>Total Amount:</span>
                    <strong>₹{totalBill}</strong>
                  </div>
                  <div className="cartActionBtns">
                    <button className="clearCartBtn" onClick={handleClearCart}>Clear Cart</button>
                    <button className="checkoutBtn" onClick={handleCheckout}>Place Order (₹{totalBill})</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="emptyCartState">
                <p>Your cart is empty 🥣</p>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Add delicious dishes from the menu to fill your cart!</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showModal && (
        <div className="authModalOverlay" onClick={() => setShowModal(false)}>
          <div className="authModalCard" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>{isRegister ? 'Sign Up for TastyGo' : 'Login to TastyGo'}</h3>
              <button className="closeBtn" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleAuthSubmit} className="authForm">
              {isRegister && (
                <div className="inputGroup">
                  <label>Username</label>
                  <input
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="inputGroup">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="inputGroup">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="submitAuthBtn" disabled={loading}>
                {loading ? 'Processing...' : isRegister ? 'Register' : 'Login'}
              </button>
            </form>

            <div className="toggleAuthMode">
              {isRegister ? (
                <p>Already have an account? <span onClick={() => setIsRegister(false)}>Login</span></p>
              ) : (
                <p>New to TastyGo? <span onClick={() => setIsRegister(true)}>Create an account</span></p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* My Orders Modal Drawer */}
      {showOrdersModal && (
        <div className="authModalOverlay" onClick={() => setShowOrdersModal(false)}>
          <div className="authModalCard cartModalCard" style={{ maxWidth: '540px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>📦 Your Order History</h3>
              <button className="closeBtn" onClick={() => setShowOrdersModal(false)}>✕</button>
            </div>

            {loadingOrders ? (
              <div style={{ textAlign: 'center', padding: '30px', color: '#fc8019', fontWeight: 600 }}>
                Loading your orders...
              </div>
            ) : myOrders.length > 0 ? (
              <div className="cartItemsList" style={{ maxHeight: '350px' }}>
                {myOrders.map((order, index) => (
                  <div key={order._id || index} className="cartItemRow" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '10px', padding: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
                        📅 {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        padding: '3px 10px',
                        borderRadius: '12px',
                        background: order.status === 'Delivered' ? '#dcfce7' : '#fef3c7',
                        color: order.status === 'Delivered' ? '#166534' : '#92400e'
                      }}>
                        {order.status || 'Placed'}
                      </span>
                    </div>

                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {order.items?.map((it, idx) => {
                        const rawImg = it.image || it.product?.image;
                        const imgSrc = rawImg
                          ? rawImg.startsWith('data:') || rawImg.startsWith('http')
                            ? rawImg
                            : `${API_URL}/uploads/${rawImg}`
                          : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80';

                        return (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <img
                                src={imgSrc}
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80';
                                }}
                                alt={it.productName || 'Food Item'}
                                style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #e2e8f0' }}
                              />
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <strong style={{ fontSize: '0.92rem', color: '#1e293b' }}>
                                  {it.productName || it.product?.productName || 'Food Item'}
                                </strong>
                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                  Qty: {it.qty || 1} • ₹{it.price || 0} each
                                </span>
                              </div>
                            </div>
                            <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>
                              ₹{(it.price || 0) * (it.qty || 1)}
                            </strong>
                          </div>
                        );
                      })}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', paddingTop: '8px', borderTop: '1px dashed #cbd5e1', gap: '4px', fontSize: '0.82rem', color: '#64748b' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>💵 <strong>{order.paymentMethod || 'Cash on Delivery'}</strong> ({order.paymentStatus || 'Pending'})</span>
                      </div>
                      <div>📍 <strong>Address:</strong> {order.shippingAddress || 'Customer Address'}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', paddingTop: '4px', fontWeight: 800, color: '#fc8019', fontSize: '0.95rem' }}>
                        <span>Total Paid:</span>
                        <span>₹{order.totalAmount}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="emptyCartState">
                <p>No orders placed yet 🛒</p>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Your ordered dishes will appear here!</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cash on Delivery Checkout Modal */}
      {showPaymentModal && (
        <div className="authModalOverlay" onClick={() => setShowPaymentModal(false)}>
          <div className="authModalCard cartModalCard" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>💵 Cash on Delivery Checkout</h3>
              <button className="closeBtn" onClick={() => setShowPaymentModal(false)}>✕</button>
            </div>

            <form onSubmit={handleProcessPayment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="inputGroup">
                <label>📍 Delivery Address</label>
                <textarea
                  rows="2"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.9rem',
                    fontFamily: 'inherit',
                    outline: 'none',
                    resize: 'none'
                  }}
                  required
                />
              </div>

              <div className="inputGroup">
                <label>💵 Payment Method</label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '2px solid #10b981',
                    background: '#ecfdf5',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    color: '#047857',
                    marginTop: '4px'
                  }}
                >
                  💵 Cash on Delivery (COD)
                </div>
              </div>

              <div style={{ background: '#f1f5f9', padding: '12px 16px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Items Total:</span>
                  <span>₹{totalBill}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981', fontWeight: 600 }}>
                  <span>Delivery Fee:</span>
                  <span>FREE 🎉</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0f172a', fontWeight: 800, fontSize: '1.05rem', borderTop: '1px solid #cbd5e1', paddingTop: '6px' }}>
                  <span>Grand Total:</span>
                  <span style={{ color: '#fc8019' }}>₹{totalBill}</span>
                </div>
              </div>

              <button
                type="submit"
                className="submitAuthBtn"
                disabled={isProcessingPayment}
                style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', marginTop: '4px' }}
              >
                {isProcessingPayment ? 'Confirming Order...' : `Confirm Order (Cash on Delivery - ₹${totalBill})`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* User Profile & Address Modal Drawer */}
      {showProfileModal && (
        <div className="authModalOverlay" onClick={() => setShowProfileModal(false)}>
          <div className="authModalCard" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>👤 Customer Profile & Address</h3>
              <button className="closeBtn" onClick={() => setShowProfileModal(false)}>✕</button>
            </div>

            <form onSubmit={handleSaveProfile} className="authForm">
              <div className="inputGroup">
                <label>📧 Email Address</label>
                <input
                  type="email"
                  value={user || ''}
                  disabled
                  style={{ background: '#f1f5f9', cursor: 'not-allowed', color: '#64748b' }}
                />
              </div>

              <div className="inputGroup">
                <label>👤 Username</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={username || user?.split('@')[0] || ''}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="inputGroup">
                <label>📱 Phone Number</label>
                <input
                  type="tel"
                  placeholder="Enter contact number"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="submitAuthBtn" disabled={isUpdatingProfile}>
                {isUpdatingProfile ? 'Saving Changes...' : 'Save Profile'}
              </button>
            </form>

            <div style={{ marginTop: '15px', borderTop: '1px solid #cbd5e1', paddingTop: '15px' }}>
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  setShowProfileModal(false);
                }}
                className="submitAuthBtn"
                style={{
                  background: '#e74c3c',
                  width: '100%',
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Banner */}
      {toastMsg && (
        <div className="cartToastNotification">
          {toastMsg}
        </div>
      )}
    </>
  );
};

export default TopBar;