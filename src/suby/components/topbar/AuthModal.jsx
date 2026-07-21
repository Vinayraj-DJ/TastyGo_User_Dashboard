import React, { useState } from 'react';
import { API_URL } from '../../api';
import './AuthModal.css';

const AuthModal = ({ isOpen, onClose, showToast, onLoginSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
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
          setIsRegister(false);
          setPassword('');
        } else {
          showToast('👋 Welcome back! Logged in successfully.');
          const loggedEmail = data.user?.email || email;
          const token = data.token || '';
          const userId = data.user?.id || '';

          if (token) localStorage.setItem('userToken', token);
          if (userId) localStorage.setItem('userId', userId);
          localStorage.setItem('userEmail', loggedEmail);

          onLoginSuccess(loggedEmail, token, userId);
          setUsername('');
          setPassword('');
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

  return (
    <div className="authModalOverlay" onClick={onClose}>
      <div className="authModalCard" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h3>{isRegister ? 'Sign Up for TastyGo' : 'Login to TastyGo'}</h3>
          <button className="closeBtn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="authForm">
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
  );
};

export default AuthModal;
