import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setBusy(true);
    try {
      await register(name, email, password);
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
          <h2>Create Account</h2>
          <p>Join our sweet little world.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="register-name">Full Name</label>
            <input id="register-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" maxLength="80" required />
          </div>
          <div className="form-group">
            <label htmlFor="register-email">Email Address</label>
            <input id="register-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
          </div>
          <div className="form-group">
            <label htmlFor="register-password">Password (at least 8 characters)</label>
            <input id="register-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" minLength="8" required />
          </div>
          <button className="submit-btn" type="submit" disabled={busy}>{busy ? 'PLEASE WAIT…' : 'CREATE ACCOUNT'}</button>
        </form>
        {message && <p className="status-message error-message" role="alert">{message}</p>}
        <p className="switch-text">Already have an account? <Link to="/login">Login</Link></p>
      </section>
      <div className="auth-footer">SWEET BITES · BAKED WITH LOVE</div>
    </main>
  );
}
