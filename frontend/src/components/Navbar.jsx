import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Globe, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #003580 0%, #0071c2 100%)',
      padding: '0 24px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 2px 8px rgba(0,53,128,0.3)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          background: 'white',
          borderRadius: '50%',
          width: 36,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Globe size={20} color="#0071c2" />
        </div>
        <div>
          <span style={{ color: 'white', fontWeight: 800, fontSize: 20, letterSpacing: -0.5 }}>Trip</span>
          <span style={{ color: '#ffd700', fontWeight: 800, fontSize: 20 }}>Serve</span>
        </div>
      </Link>

      {/* Nav links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {user ? (
          <>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: 'white',
              background: 'rgba(255,255,255,0.15)',
              padding: '6px 14px',
              borderRadius: 20,
            }}>
              <User size={16} />
              <span style={{ fontSize: 14, fontWeight: 500 }}>{user.name}</span>
              <span style={{
                background: user.role === 'vendor' ? '#ffd700' : 'rgba(255,255,255,0.3)',
                color: user.role === 'vendor' ? '#003580' : 'white',
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 10,
                textTransform: 'uppercase',
              }}>{user.role}</span>
            </div>

            <Link
              to={user.role === 'vendor' ? '/vendor/dashboard' : '/customer/dashboard'}
              style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}
            >
              Dashboard
            </Link>

            <button onClick={handleLogout} style={{
              background: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.3)',
              color: 'white',
              padding: '6px 14px',
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 14,
              fontWeight: 500,
              fontFamily: 'Poppins',
            }}>
              <LogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline btn-sm" style={{
              borderColor: 'rgba(255,255,255,0.5)',
              color: 'white',
              background: 'transparent',
            }}>
              Login
            </Link>
            <Link to="/signup" className="btn btn-sm" style={{
              background: '#ffd700',
              color: '#003580',
            }}>
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
