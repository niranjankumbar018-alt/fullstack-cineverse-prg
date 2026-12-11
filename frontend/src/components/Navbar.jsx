import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Compass,
  Film,
  Home,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useWatchlist } from '../hooks/useWatchlist';
import { useToast } from '../hooks/useToast';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { watchlist } = useWatchlist();
  const toast = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/discover?q=${encodeURIComponent(trimmed)}` : '/discover');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
    navigate('/');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">
            <Film size={20} />
          </span>
          <span className="brand-text">
            Cine<span>Verse</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" end className={navLinkClass}>
            <Home size={16} /> Home
          </NavLink>
          <NavLink to="/discover" className={navLinkClass}>
            <Compass size={16} /> Discover
          </NavLink>
          <NavLink to="/recommendations" className={navLinkClass}>
            <Sparkles size={16} /> For You
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/profile" className={navLinkClass}>
              <Bookmark size={16} /> Watchlist ({watchlist.length})
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck size={16} /> Admin
            </NavLink>
          )}
        </nav>

        <form className="nav-search-form" onSubmit={handleSearch}>
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search movies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search movies"
          />
        </form>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="user-pill">
                <span className="user-avatar-sm">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span>{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={handleLogout}
                title="Logout"
              >
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary">
                Join Free
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="nav-mobile-open">
          <form
            className="nav-search-form"
            style={{ display: 'flex', width: '100%' }}
            onSubmit={handleSearch}
          >
            <Search size={16} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>

          <NavLink
            to="/"
            end
            className={navLinkClass}
            onClick={() => setMobileOpen(false)}
          >
            <Home size={16} /> Home
          </NavLink>
          <NavLink
            to="/discover"
            className={navLinkClass}
            onClick={() => setMobileOpen(false)}
          >
            <Compass size={16} /> Discover
          </NavLink>
          <NavLink
            to="/recommendations"
            className={navLinkClass}
            onClick={() => setMobileOpen(false)}
          >
            <Sparkles size={16} /> Recommendations
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/profile"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <User size={16} /> Profile & Watchlist ({watchlist.length})
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <ShieldCheck size={16} /> Admin Dashboard
                </NavLink>
              )}
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleLogout}
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Link
                to="/login"
                className="btn btn-outline"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
