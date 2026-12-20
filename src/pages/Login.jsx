import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setBusy(true);
    try {
      await login(email, password);
      navigate('/home');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="hero-copy">
        <small>WELCOME TO OUR WORLD</small>
        <h1>Made with<br />love &amp; sugar.</h1>
        <p>A little corner of sweetness, freshly baked moments and beautiful memories. Welcome to Sweet Bites.</p>
      </section>
      <section className="auth-card">
        <div className="card-header">
          <div className="symbol">✦</div>
          <h2>Welcome Back</h2>
          <p>Sign in to discover something sweet.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" minLength="8" required />
          </div>
          <button className="submit-btn" type="submit" disabled={busy}>{busy ? 'PLEASE WAIT…' : 'LOGIN'}</button>
        </form>
        {message && <p className="status-message error-message" role="alert">{message}</p>}
        <p className="switch-text">Don't have an account? <Link to="/register">Create Account</Link></p>
      </section>
      <div className="auth-footer">SWEET BITES · BAKED WITH LOVE</div>
    </main>
  );
}
