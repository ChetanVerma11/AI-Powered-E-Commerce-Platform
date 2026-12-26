import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Sparkles,
  LogOut,
  Package,
  LayoutDashboard,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { SearchBar } from './SearchBar';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, wishlist, openAssistant } = useStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
    }`;

  const handleLogout = async () => {
    setProfileOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-7">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-xs font-bold text-white">
              S
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-ink">
              ShopMind<span className="ml-1 font-normal text-accent">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              Shop
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
            <NavLink to="/ai-assistant" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <Sparkles size={13} className="text-accent" />
                AI Assistant
              </span>
            </NavLink>
          </nav>
        </div>

        {/* Center: Search */}
        <div className="hidden max-w-md flex-1 md:block">
          <SearchBar />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface hover:text-ink md:hidden"
            aria-label="Toggle search"
          >
            <Search size={18} />
          </button>

          <Link
            to="/wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface hover:text-ink"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart size={18} />
            {wishlist.length > 0 && (
              <span className="price-num absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface hover:text-ink"
            aria-label="Cart"
            title="Cart"
          >
            <ShoppingBag size={18} />
            {cart.itemCount > 0 && (
              <span className="price-num absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">
                {cart.itemCount}
              </span>
            )}
          </Link>

          {/* Profile dropdown */}
          <div ref={menuRef} className="relative">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <span className="hidden max-w-[90px] truncate sm:inline">
                    {user?.name?.split(' ')[0]}
                  </span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-56 overflow-hidden rounded-xl border border-line bg-white py-1.5 shadow-pop">
                    <div className="border-b border-line px-4 py-2.5">
                      <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
                      <p className="truncate text-xs text-ink-subtle">{user?.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-surface"
                    >
                      <LayoutDashboard size={15} className="text-ink-muted" />
                      Dashboard
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-surface"
                    >
                      <Package size={15} className="text-ink-muted" />
                      My Orders
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-surface"
                    >
                      <User size={15} className="text-ink-muted" />
                      Profile & Addresses
                    </Link>
                    <Link
                      to="/recommendations"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-surface"
                    >
                      <Sparkles size={15} className="text-accent" />
                      For You
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 border-t border-line px-4 py-2 text-sm font-medium text-accent hover:bg-accent-soft/60"
                      >
                        <ShieldCheck size={15} />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 border-t border-line px-4 py-2 text-left text-sm text-danger hover:bg-danger-soft"
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors hover:bg-surface"
              >
                <User size={15} />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface hover:text-ink lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Search bar */}
      {mobileSearchOpen && (
        <div className="border-t border-line bg-white px-4 py-3 md:hidden">
          <SearchBar onAfterSubmit={() => setMobileSearchOpen(false)} />
        </div>
      )}

      {/* Mobile Drawer Nav */}
      {mobileOpen && (
        <nav className="border-t border-line bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/products', label: 'Shop All' },
              { to: '/categories', label: 'Categories' },
              { to: '/ai-assistant', label: 'AI Shopping Assistant' },
              { to: '/recommendations', label: 'Recommended For You' },
              { to: '/compare', label: 'Compare Products' },
              { to: '/about', label: 'About' },
              { to: '/contact', label: 'Contact' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false);
                openAssistant(null);
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white"
            >
              <Sparkles size={15} />
              Ask AI Shopping Assistant
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
