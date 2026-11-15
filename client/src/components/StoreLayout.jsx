import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { FiSearch, FiShoppingBag, FiUser, FiMenu, FiX } from 'react-icons/fi';
import { useAuth, useCart, useSettings } from '../context/contexts.js';

const NAV = [
  { label: 'Shop all', to: '/shop' },
  { label: 'Men', to: '/shop?department=Men' },
  { label: 'Women', to: '/shop?department=Women' },
  { label: 'Kids', to: '/shop?department=Kids' },
];

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="ClothGap home">
      cloth<span>gap</span>
    </Link>
  );
}

export default function StoreLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMenuOpen(false);
  };

  return (
    <div className="store">
      {settings.announcement && <div className="announcement">{settings.announcement}</div>}

      <header className="header">
        <div className="container header-row">
          <button className="icon-btn menu-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>

          <Logo />

          <nav className={`nav ${menuOpen ? 'open' : ''}`}>
            {NAV.map((item) => (
              <Link key={item.label} to={item.to} onClick={() => setMenuOpen(false)}>
                {item.label}
              </Link>
            ))}
          </nav>

          <form className="search" onSubmit={onSearch} role="search">
            <FiSearch aria-hidden="true" />
            <input
              type="search"
              placeholder="Search products"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search products"
            />
          </form>

          <div className="header-actions">
            {user ? (
              <div className="user-menu">
                <button className="icon-btn" aria-label="Account">
                  <FiUser />
                  <span className="user-name">{user.name.split(' ')[0]}</span>
                </button>
                <div className="user-dropdown">
                  <Link to="/orders">My orders</Link>
                  {user.role === 'admin' && <Link to="/admin">Admin panel</Link>}
                  <button onClick={logout}>Log out</button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="icon-btn" aria-label="Log in">
                <FiUser />
                <span className="user-name">Log in</span>
              </Link>
            )}
            <Link to="/cart" className="icon-btn cart-link" aria-label={`Cart, ${count} items`}>
              <FiShoppingBag />
              {count > 0 && <span className="cart-count">{count}</span>}
            </Link>
          </div>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <Logo />
            <p className="muted">Everyday clothing, made to be worn often.</p>
          </div>
          <div>
            <h4>Shop</h4>
            {NAV.map((item) => (
              <Link key={item.label} to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/orders">My orders</Link>
            <Link to="/cart">Cart</Link>
            {!user && <Link to="/register">Create account</Link>}
          </div>
          <div>
            <h4>Help</h4>
            <p className="muted">Cash on delivery across Pakistan.</p>
            {settings.supportEmail && <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>}
          </div>
        </div>
        <div className="container footer-bottom muted">
          © {new Date().getFullYear()} {settings.storeName}. A portfolio project built with the MERN stack.
        </div>
      </footer>
    </div>
  );
}
