import React, { useState, useEffect } from "react";
import { API_URL } from "../api";
import { useParams } from "react-router-dom";
import TopBar from "./TopBar";

const ProductMenu = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [toastMessage, setToastMessage] = useState('');

  const { firmId, firmName } = useParams();

  const syncCartFromStorage = () => {
    const userEmail = localStorage.getItem("userEmail");
    const userToken = localStorage.getItem("userToken");
    const isLoggedIn = Boolean(userEmail && userToken);

    if (!isLoggedIn) {
      setCart({});
      return;
    }

    const savedCart = localStorage.getItem('tastyGoCart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        setCart({});
      }
    } else {
      setCart({});
    }
  };

  useEffect(() => {
    syncCartFromStorage();
    window.addEventListener('cartUpdated', syncCartFromStorage);
    return () => window.removeEventListener('cartUpdated', syncCartFromStorage);
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('tastyGoCart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleAddItem = (item) => {
    const userEmail = localStorage.getItem('userEmail');
    const userToken = localStorage.getItem('userToken');
    const isLoggedIn = Boolean(userEmail && userToken);

    if (!isLoggedIn) {
      showToast('⚠️ Please login first to add items to cart!');
      window.dispatchEvent(new Event('openAuthModal'));
      return;
    }

    const currentQty = cart[item._id]?.qty || 0;
    const newQty = currentQty + 1;
    const newCart = {
      ...cart,
      [item._id]: {
        ...item,
        qty: newQty
      }
    };
    updateCart(newCart);
    showToast(`Added 1 x ${item.productName} to cart!`);
  };

  const handleRemoveItem = (item) => {
    const currentQty = cart[item._id]?.qty || 0;
    if (currentQty <= 1) {
      const newCart = { ...cart };
      delete newCart[item._id];
      updateCart(newCart);
      showToast(`Removed ${item.productName} from cart`);
    } else {
      const newCart = {
        ...cart,
        [item._id]: {
          ...item,
          qty: currentQty - 1
        }
      };
      updateCart(newCart);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 2500);
  };

  const productHandler = async () => {
    try {
      let response = await fetch(`${API_URL}/product/${firmId}/products`);
      if (!response.ok) {
        response = await fetch(`${API_URL}/product/firm/${firmId}`);
      }
      const newProductData = await response.json();
      setProducts(newProductData.products || []);
    } catch (error) {
      console.error("product failed to fetch", error);
    }
  };

  useEffect(() => {
    productHandler();
  }, []);

  return (
    <>
      <TopBar />
      <section className="productSection">
        <h3>{firmName}</h3>
        {Array.isArray(products) && products.length > 0 ? (
          products.map((item) => {
            const qty = cart[item._id]?.qty || 0;

            return (
              <div className="productBox" key={item._id}>
                <div>
                  <div><strong>{item.productName}</strong></div>
                  {item.bestSeller && (
                    <div style={{ margin: '4px 0' }}>
                      <span style={{
                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                        color: '#ffffff',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        display: 'inline-block',
                        boxShadow: '0 2px 4px rgba(217, 119, 6, 0.25)',
                        letterSpacing: '0.5px'
                      }}>
                        ★ Bestseller
                      </span>
                    </div>
                  )}
                  <div style={{ fontWeight: 600, color: '#2b2d42' }}>₹{item.price}</div>
                  <div style={{ fontSize: '0.88rem', color: '#6c757d' }}>{item.description}</div>
                </div>
                <div className="productGroup">
                  <img src={
                    item.image
                      ? item.image.startsWith("data:") || item.image.startsWith("http://") || item.image.startsWith("https://")
                        ? item.image
                        : `${API_URL}/uploads/${item.image}`
                      : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80"
                  } 
                  onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80";
                  }}
                  alt={item.productName || "Product Image"} />
                  
                  {qty > 0 ? (
                    <div className="qtyControlBox">
                      <button className="qtyBtn" onClick={() => handleRemoveItem(item)}>-</button>
                      <span className="qtyValue">{qty}</span>
                      <button className="qtyBtn" onClick={() => handleAddItem(item)}>+</button>
                    </div>
                  ) : (
                    <div className="addButton" onClick={() => handleAddItem(item)}>
                      ADD
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p style={{ textAlign: 'center', margin: '30px 0', color: '#7e808c' }}>No items available for this restaurant menu.</p>
        )}
      </section>

      {toastMessage && (
        <div className="cartToastNotification">
          {toastMessage}
        </div>
      )}
    </>
  );
};

export default ProductMenu;
