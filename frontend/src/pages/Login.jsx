import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginAPI } from '../api';
import toast from 'react-hot-toast';
import { Globe, Mail, Lock, ArrowRight } from 'lucide-react';

export default function Login() {
  const [searchParams] = useSearchParams();
  // Role can be passed as query param: /login?role=vendor
  const [role, setRole] = useState(searchParams.get('role') || 'customer');
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginAPI({ ...form, role });
      login(res.data.token, res.data.user);
      toast.success(res.data.message);
      navigate(role === 'vendor' ? '/vendor/dashboard' : '/customer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Quick demo login fill
  // const fillDemo = () => {
  //   if (role === 'customer') {
  //     setForm({ email: 'customer@demo.com', password: 'demo123' });
  //   } else {
  //     setForm({ email: 'vendor@demo.com', password: 'demo123' });
  //   }
  // };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      background: 'linear-gradient(135deg, #003580 0%, #0071c2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        background: 'white',
        borderRadius: 16,
        padding: '40px 36px',
        width: '100%',
        maxWidth: 420,
        boxShadow: '0 20px 60px rgba(0,53,128,0.3)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Globe size={40} color="#0071c2" style={{ marginBottom: 8 }} />
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#003580' }}>
            Welcome to <span style={{ color: '#0071c2' }}>Trip</span><span style={{ color: '#ff6b00' }}>Serve</span>
          </h1>
          <p style={{ color: '#627282', fontSize: 14, marginTop: 4 }}>Sign in to your account</p>
        </div>

        {/* Role toggle */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: '#f5f7fa',
          borderRadius: 10,
          padding: 4,
          marginBottom: 24,
        }}>
          {['customer', 'vendor'].map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              style={{
                padding: '10px',
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer',
                fontFamily: 'Poppins',
                fontWeight: 600,
                fontSize: 14,
                transition: 'all 0.2s',
                background: role === r ? (r === 'vendor' ? '#003580' : '#0071c2') : 'transparent',
                color: role === r ? 'white' : '#627282',
                textTransform: 'capitalize',
              }}
            >
              {r === 'customer' ? '👤 Customer' : '🏢 Vendor'}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                style={{ paddingLeft: 40 }}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Your password"
                required
                style={{ paddingLeft: 40 }}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Logging in...' : <>Login as {role} <ArrowRight size={16} /></>}
          </button>
        </form>

        {/* Demo credentials button
        <button
          onClick={fillDemo}
          style={{
            width: '100%',
            marginTop: 12,
            padding: '10px',
            background: '#fff3e0',
            border: '1px dashed #ff6b00',
            borderRadius: 8,
            color: '#e65100',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'Poppins',
          }}
        >
          🧪 Fill Demo {role} credentials
        </button> */}

        <div style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: '#627282' }}>
          {role === 'customer' ? (
            <>No account? <Link to="/signup" style={{ color: '#0071c2', fontWeight: 600 }}>Sign up</Link></>
          ) : (
            <>No vendor account? <Link to="/vendor/signup" style={{ color: '#ff6b00', fontWeight: 600 }}>Register as Vendor</Link></>
          )}
        </div>
      </div>
    </div>
  );
}
