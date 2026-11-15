import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiGrid, FiBox, FiTag, FiShoppingCart, FiUsers, FiPercent, FiStar, FiSettings, FiLogOut, FiExternalLink, FiMenu,
} from 'react-icons/fi';
import { useAuth } from '../context/contexts.js';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/orders', label: 'Orders', icon: FiShoppingCart },
  { to: '/admin/products', label: 'Products', icon: FiBox },
  { to: '/admin/categories', label: 'Categories', icon: FiTag },
  { to: '/admin/users', label: 'Customers', icon: FiUsers },
  { to: '/admin/coupons', label: 'Coupons', icon: FiPercent },
  { to: '/admin/reviews', label: 'Reviews', icon: FiStar },
  { to: '/admin/settings', label: 'Settings', icon: FiSettings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin">
      <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
        <Link to="/admin" className="logo logo-light">
          cloth<span>gap</span>
        </Link>
        <p className="admin-sidebar-label">Admin panel</p>
        <nav>
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setOpen(false)}>
              <link.icon />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <Link to="/">
            <FiExternalLink /> View store
          </Link>
          <button onClick={onLogout}>
            <FiLogOut /> Log out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="icon-btn admin-menu" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            <FiMenu />
          </button>
          <span className="muted">
            Signed in as <strong>{user?.name}</strong>
          </span>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
