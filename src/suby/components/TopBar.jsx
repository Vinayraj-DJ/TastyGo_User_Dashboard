import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../api';

// Modular Modal Components
import AuthModal from './topbar/AuthModal';
import CartModal from './topbar/CartModal';
import OrdersModal from './topbar/OrdersModal';
import PaymentModal from './topbar/PaymentModal';
import ProfileModal from './topbar/ProfileModal';

const TopBar = ({ onSearch, onCityChange, selectedCity = "All" }) => {
  const [showModal, setShowModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState(false);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [shippingAddress, setShippingAddress] = useState(localStorage.getItem('userAddress') || '');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [userPhone, setUserPhone] = useState(localStorage.getItem('userPhone') || '+91 9876543210');
  const [userAddress, setUserAddress] = useState(localStorage.getItem('userAddress') || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg('');
    }, 3500);
  };

  const fetchUserProfile = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    try {
      const res = await fetch(`${API_URL}/user/single-user/${userId}`);
      const data = await res.json();
      if (res.ok && data.user) {
        setUsername(data.user.username || '');
        setUserPhone(data.user.phone || '');
        setUserAddress(data.user.address || '');
        localStorage.setItem('userPhone', data.user.phone || '');
        localStorage.setItem('userAddress', data.user.address || '');
        if (data.user.address) {
          setShippingAddress(data.user.address);
        }
      }
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
    }
  };

  useEffect(() => {
    if (showProfileModal) {
      fetchUserProfile();
    }
  }, [showProfileModal]);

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
          phone: userPhone,
          address: userAddress
        })
      });

      const data = await res.json();
      if (res.ok && data.success !== false) {
        localStorage.setItem('userPhone', userPhone);
        localStorage.setItem('userAddress', userAddress);
        setShippingAddress(userAddress);
        showToast('🎉 Profile updated successfully!');
        setShowProfileModal(false);
      } else {
        showToast(data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      localStorage.setItem('userPhone', userPhone);
      localStorage.setItem('userAddress', userAddress);
      setShippingAddress(userAddress);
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
      fetchUserProfile();
    } else {
      setUser(null);
    }
  }, []);

  const calculateCart = () => {
    const userEmail = localStorage.getItem('userEmail');
    const userToken = localStorage.getItem('userToken');
    const isLoggedIn = Boolean(userEmail && userToken);

    if (!isLoggedIn) {
      setCartItems([]);
      setCartCount(0);
      return;
    }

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
    const handleClickOutside = (event) => {
      if (!event.target.closest('.locationSelector')) {
        setIsCityDropdownOpen(false);
      }
    };
    window.addEventListener('cartUpdated', calculateCart);
    window.addEventListener('openAuthModal', handleOpenAuth);
    window.addEventListener('click', handleClickOutside);
    return () => {
      window.removeEventListener('cartUpdated', calculateCart);
      window.removeEventListener('openAuthModal', handleOpenAuth);
      window.removeEventListener('click', handleClickOutside);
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

  const onLoginSuccess = (loggedEmail, token, userId) => {
    setUser(loggedEmail);
    setShowModal(false);
    fetchUserProfile();
    window.dispatchEvent(new Event('cartUpdated'));

    // Check if cart has items and open checkout directly if so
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
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('userPhone');
    localStorage.removeItem('userAddress');
    localStorage.removeItem('tastyGoCart');
    setUser(null);
    setUsername('');
    setUserPhone('');
    setUserAddress('');
    setShippingAddress('');
    window.dispatchEvent(new Event('cartUpdated'));
    showToast('👋 Logged out successfully');
  };

  const totalBill = cartItems.reduce((acc, item) => acc + (Number(item.price || 0) * (item.qty || 0)), 0);

  return (
    <>
      <section className="topBarSection">
        <div className="companyTitle" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <Link to="/" className="link">
            <h2 style={{ color: '#fc8019', margin: 0, fontWeight: 800 }}>TastyGo</h2>
          </Link>
          {onCityChange && (
            <div 
              className={`locationSelector ${isCityDropdownOpen ? 'open' : ''}`}
              onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
            >
              <span style={{ fontSize: '1.05rem', lineHeight: '1' }}>📍</span>
              <span className="selectedCityText">
                {selectedCity === 'All' ? 'All Cities' : selectedCity}
              </span>
              {isCityDropdownOpen && (
                <ul className="customCityDropdown">
                  <li onClick={() => onCityChange('All')}>All Cities</li>
                  <li onClick={() => onCityChange('Hyderabad')}>Hyderabad</li>
                  <li onClick={() => onCityChange('Bengaluru')}>Bengaluru</li>
                </ul>
              )}
            </div>
          )}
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
          <a
            href="https://tasty-go-vendor-dashboard-iota.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '6px 14px',
              background: '#fff0e5',
              color: '#fc8019',
              border: '1.5px solid #fc8019',
              borderRadius: '20px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.88rem',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            🏪 Vendor Panel
          </a>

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

        {/* Hamburger Menu Toggle Icon for Mobile */}
        <div className="mobileMenuToggle" onClick={() => setShowMobileMenu(!showMobileMenu)}>
          ☰
        </div>
      </section>

      {/* Mobile Dropdown Menu */}
      {showMobileMenu && (
        <>
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              zIndex: 998,
              background: 'transparent'
            }}
            onClick={() => setShowMobileMenu(false)}
          />
          <div className="mobileDropdownMenu">
            <div className="mobileDropdownContent">
              <a 
                href="https://tasty-go-vendor-dashboard-iota.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="mobileMenuItem"
                style={{ textDecoration: 'none', display: 'block' }}
                onClick={() => setShowMobileMenu(false)}
              >
                🏪 Vendor Panel
              </a>

              <div 
                className="mobileMenuItem" 
                onClick={() => { setShowCartModal(true); setShowMobileMenu(false); }}
              >
                🛒 Cart ({cartCount})
              </div>

              {user ? (
                <>
                  <div 
                    className="mobileMenuItem" 
                    onClick={() => { fetchUserOrders(); setShowMobileMenu(false); }}
                  >
                    📦 My Orders
                  </div>
                  <div 
                    className="mobileMenuItem" 
                    onClick={() => { setShowProfileModal(true); setShowMobileMenu(false); }}
                  >
                    👤 Profile & Address
                  </div>
                </>
              ) : (
                <div 
                  className="mobileMenuItem" 
                  onClick={() => { setShowModal(true); setShowMobileMenu(false); }}
                >
                  🔐 Login / SignUp
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Connected Modal Drawer/Card Views */}
      <AuthModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        showToast={showToast}
        onLoginSuccess={onLoginSuccess}
      />

      <CartModal
        isOpen={showCartModal}
        onClose={() => setShowCartModal(false)}
        cartItems={cartItems}
        cartCount={cartCount}
        totalBill={totalBill}
        orderPlacedSuccess={orderPlacedSuccess}
        setOrderPlacedSuccess={setOrderPlacedSuccess}
        handleQtyChange={handleQtyChange}
        handleClearCart={handleClearCart}
        handleCheckout={handleCheckout}
      />

      <OrdersModal
        isOpen={showOrdersModal}
        onClose={() => setShowOrdersModal(false)}
        myOrders={myOrders}
        loadingOrders={loadingOrders}
        apiUrl={API_URL}
      />

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        shippingAddress={shippingAddress}
        setShippingAddress={setShippingAddress}
        paymentMethod={paymentMethod}
        totalBill={totalBill}
        isProcessingPayment={isProcessingPayment}
        onSubmit={handleProcessPayment}
      />

      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
        username={username}
        setUsername={setUsername}
        userPhone={userPhone}
        setUserPhone={setUserPhone}
        userAddress={userAddress}
        setUserAddress={setUserAddress}
        isUpdatingProfile={isUpdatingProfile}
        onSubmit={handleSaveProfile}
        onLogout={handleLogout}
      />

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