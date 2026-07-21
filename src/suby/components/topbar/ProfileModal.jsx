import React from 'react';
import './ProfileModal.css';

const ProfileModal = ({
  isOpen,
  onClose,
  user,
  username,
  setUsername,
  userPhone,
  setUserPhone,
  userAddress,
  setUserAddress,
  isUpdatingProfile,
  onSubmit,
  onLogout
}) => {
  if (!isOpen) return null;

  return (
    <div className="authModalOverlay" onClick={onClose}>
      <div className="authModalCard profileModalCard" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h3>👤 Customer Profile & Address</h3>
          <button className="closeBtn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={onSubmit} className="authForm profileForm">
          <div className="inputGroup">
            <label>📧 Email Address</label>
            <input
              type="email"
              value={user || ''}
              disabled
              className="disabledInput"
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

          <div className="inputGroup">
            <label>📍 Delivery Address</label>
            <textarea
              placeholder="Enter your delivery address"
              value={userAddress}
              onChange={(e) => setUserAddress(e.target.value)}
              rows="2"
              className="addressTextarea"
            />
          </div>

          <button type="submit" className="submitAuthBtn saveProfileBtn" disabled={isUpdatingProfile}>
            {isUpdatingProfile ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>

        <div className="logoutSection">
          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="submitAuthBtn logoutBtn"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
