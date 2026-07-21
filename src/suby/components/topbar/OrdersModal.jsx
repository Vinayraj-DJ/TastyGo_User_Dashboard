import React from 'react';
import './OrdersModal.css';

const OrdersModal = ({ isOpen, onClose, myOrders, loadingOrders, apiUrl }) => {
  if (!isOpen) return null;

  return (
    <div className="authModalOverlay" onClick={onClose}>
      <div className="authModalCard cartModalCard ordersModalCard" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h3>📦 Your Order History</h3>
          <button className="closeBtn" onClick={onClose}>✕</button>
        </div>

        {loadingOrders ? (
          <div className="ordersLoadingState">
            Loading your orders...
          </div>
        ) : myOrders.length > 0 ? (
          <div className="cartItemsList ordersItemsList">
            {myOrders.map((order, index) => (
              <div key={order._id || index} className="cartItemRow orderItemRow">
                <div className="orderRowHeader">
                  <span className="orderDate">
                    📅 {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className={`orderStatusBadge ${order.status === 'Delivered' ? 'statusDelivered' : 'statusPending'}`}>
                    {order.status || 'Placed'}
                  </span>
                </div>

                <div className="orderProductsList">
                  {order.items?.map((it, idx) => {
                    const rawImg = it.image || it.product?.image;
                    const imgSrc = rawImg
                      ? rawImg.startsWith('data:') || rawImg.startsWith('http')
                        ? rawImg
                        : `${apiUrl}/uploads/${rawImg}`
                      : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80';

                    return (
                      <div key={idx} className="orderProductItem">
                        <div className="orderProductInfo">
                          <img
                            src={imgSrc}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80';
                            }}
                            alt={it.productName || 'Food Item'}
                            className="orderProductImg"
                          />
                          <div className="orderProductDetails">
                            <strong className="orderProductName">
                              {it.productName || it.product?.productName || 'Food Item'}
                            </strong>
                            <span className="orderProductQtyPrice">
                              Qty: {it.qty || 1} • ₹{it.price || 0} each
                            </span>
                          </div>
                        </div>
                        <strong className="orderProductSubtotal">
                          ₹{(it.price || 0) * (it.qty || 1)}
                        </strong>
                      </div>
                    );
                  })}
                </div>

                <div className="orderSummaryDetails">
                  <div className="orderPaymentMethod">
                    <span>💵 <strong>{order.paymentMethod || 'Cash on Delivery'}</strong> ({order.paymentStatus || 'Pending'})</span>
                  </div>
                  <div className="orderAddress">📍 <strong>Address:</strong> {order.shippingAddress || 'Customer Address'}</div>
                  <div className="orderGrandTotal">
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
            <span className="emptyCartSubtext">Your ordered dishes will appear here!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersModal;
