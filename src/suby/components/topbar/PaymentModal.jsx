import React from 'react';
import './PaymentModal.css';

const PaymentModal = ({
  isOpen,
  onClose,
  shippingAddress,
  setShippingAddress,
  paymentMethod,
  totalBill,
  isProcessingPayment,
  onSubmit
}) => {
  if (!isOpen) return null;

  return (
    <div className="authModalOverlay" onClick={onClose}>
      <div className="authModalCard cartModalCard paymentModalCard" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h3>💵 Cash on Delivery Checkout</h3>
          <button className="closeBtn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={onSubmit} className="paymentForm">
          <div className="inputGroup">
            <label>📍 Delivery Address</label>
            <textarea
              rows="2"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="addressTextarea"
              required
            />
          </div>

          <div className="inputGroup">
            <label>💵 Payment Method</label>
            <div className="codBadge">
              💵 Cash on Delivery (COD)
            </div>
          </div>

          <div className="billDetailsSummary">
            <div className="billDetailRowItem">
              <span>Items Total:</span>
              <span>₹{totalBill}</span>
            </div>
            <div className="billDetailRowItem deliveryFeeRow">
              <span>Delivery Fee:</span>
              <span>FREE 🎉</span>
            </div>
            <div className="billDetailRowItem grandTotalRow">
              <span>Grand Total:</span>
              <span className="grandTotalText">₹{totalBill}</span>
            </div>
          </div>

          <button
            type="submit"
            className="submitAuthBtn confirmOrderBtn"
            disabled={isProcessingPayment}
          >
            {isProcessingPayment ? 'Confirming Order...' : `Confirm Order (Cash on Delivery - ₹${totalBill})`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
