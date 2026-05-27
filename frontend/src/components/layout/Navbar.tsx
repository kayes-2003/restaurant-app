cat > /home/claude/restaurant-app/frontend/src/components/layout/Navbar.tsx << 'TSEOF'
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, signOut, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSignOut() {
    await signOut();
    toast.success('Signed out');
    navigate('/');
  }

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/menu', label: 'Menu' },
    { href: '/about', label: 'About' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-dark-950/95 backdrop-blur-sm border-b border-dark-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-brand-500 text-2xl">✦</span>
            <span className="font-display text-xl text-white tracking-wide">Bella Cucina</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link key={link.href} to={link.href}
                className={`text-sm font-medium transition-colors ${location.pathname === link.href ? 'text-brand-400' : 'text-dark-300 hover:text-white'}`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link to="/cart" className="relative p-2 text-dark-300 hover:text-white transition-colors">
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden md:flex items-center gap-2">
                {isAdmin && (
                  <Link to="/admin" className="text-xs font-medium bg-brand-500/20 text-brand-400 border border-brand-500/30 px-3 py-1.5 rounded-lg hover:bg-brand-500/30 transition-colors flex items-center gap-1">
                    <Settings size={13} /> Admin
                  </Link>
                )}
                <Link to="/profile" className="flex items-center gap-2 text-sm text-dark-300 hover:text-white transition-colors px-3 py-1.5">
                  <User size={15} />
                  <span>{profile?.full_name?.split(' ')[0] || 'Profile'}</span>
                </Link>
                <button onClick={handleSignOut} className="p-2 text-dark-400 hover:text-red-400 transition-colors">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="text-sm text-dark-300 hover:text-white px-4 py-2 transition-colors">Sign in</Link>
                <Link to="/register" className="btn-primary text-sm !py-2 !px-4">Get Started</Link>
              </div>
            )}

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-dark-300 hover:text-white">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-dark-800 animate-slide-up">
            {navLinks.map(link => (
              <Link key={link.href} to={link.href} onClick={() => setMenuOpen(false)}
                className="block px-2 py-3 text-dark-300 hover:text-white transition-colors">
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-2 py-3 text-dark-300 hover:text-white">Profile</Link>
                {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-2 py-3 text-brand-400">Admin Dashboard</Link>}
                <button onClick={handleSignOut} className="block w-full text-left px-2 py-3 text-red-400">Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-2 py-3 text-dark-300 hover:text-white">Sign in</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="block px-2 py-3 text-brand-400">Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
TSEOF






