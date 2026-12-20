import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout, authLoading } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/home');
    } catch (error) {
      window.alert(error.message);
    }
  }

  return (
    <header className="topbar">
      <NavLink className="brand" to="/home">SWEET <span>BITES</span></NavLink>
      <nav className="nav" aria-label="Main navigation">
        <NavLink to="/home">Home</NavLink>
        {!authLoading && !user && <NavLink to="/login">Login</NavLink>}
        {!authLoading && !user && <NavLink to="/register">Register</NavLink>}
        <NavLink to="/about">About Us</NavLink>
        {!authLoading && user && (
          <>
            <span className="nav-user">Hi, {user.name}</span>
            <button type="button" className="nav-logout" onClick={handleLogout}>Logout</button>
          </>
        )}
      </nav>
    </header>
  );
}
