import React from 'react';
import './CartModal.css';

const CartModal = ({
  isOpen,
  onClose,
  cartItems,
  cartCount,
  totalBill,
  orderPlacedSuccess,
  setOrderPlacedSuccess,
  handleQtyChange,
  handleClearCart,
  handleCheckout
}) => {
  if (!isOpen) return null;

  return (
    <div className="authModalOverlay" onClick={() => { onClose(); setOrderPlacedSuccess(false); }}>
      <div className="authModalCard cartModalCard" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h3>🛒 {orderPlacedSuccess ? 'Order Confirmation' : `Your TastyGo Cart (${cartCount})`}</h3>
          <button className="closeBtn" onClick={() => { onClose(); setOrderPlacedSuccess(false); }}>✕</button>
        </div>

        {orderPlacedSuccess ? (
          <div className="orderSuccessState">
            <div className="successIcon">🎉</div>
            <h3 className="successMessage">
              Order Placed Successfully!
            </h3>
            <button
              onClick={() => { setOrderPlacedSuccess(false); onClose(); }}
              className="submitAuthBtn successDoneBtn"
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
                    <strong>{item.productName || item.name}</strong>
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
            <span className="emptyCartSubtext">Add delicious dishes from the menu to fill your cart!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartModal;
