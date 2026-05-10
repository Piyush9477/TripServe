import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vendorSignup } from '../api';
import toast from 'react-hot-toast';
import { Globe, Mail, Lock, User, Briefcase, ArrowRight } from 'lucide-react';

const SERVICE_TYPES = ['Hotel', 'Flight', 'Tour Package', 'Car Rental', 'Cruise'];

export default function VendorSignup() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', businessName: '', serviceType: ''
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }
    setLoading(true);
    try {
      const res = await vendorSignup({
        name: form.name,
        email: form.email,
        password: form.password,
        businessName: form.businessName,
        serviceType: form.serviceType,
      });
      login(res.data.token, res.data.user);
      toast.success('Vendor account created! Welcome 🎉');
      navigate('/vendor/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      background: 'linear-gradient(135deg, #003580 0%, #1a237e 100%)',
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
        maxWidth: 460,
        boxShadow: '0 20px 60px rgba(0,53,128,0.3)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            background: '#003580',
            borderRadius: '50%',
            width: 56,
            height: 56,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
          }}>
            <Briefcase size={28} color="white" />
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#003580' }}>Become a Vendor</h1>
          <p style={{ color: '#627282', fontSize: 14 }}>Register your business on TripServe</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Contact Person Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
              <input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" required style={{ paddingLeft: 40 }} />
            </div>
          </div>

          <div className="form-group">
            <label>Business Name</label>
            <div style={{ position: 'relative' }}>
              <Briefcase size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
              <input name="businessName" value={form.businessName} onChange={handleChange} placeholder="e.g. Royal Stays Pvt Ltd" required style={{ paddingLeft: 40 }} />
            </div>
          </div>

          <div className="form-group">
            <label>Service Type</label>
            <select name="serviceType" value={form.serviceType} onChange={handleChange} required>
              <option value="">Select your service type</option>
              {SERVICE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Business Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="business@example.com" required style={{ paddingLeft: 40 }} />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" required style={{ paddingLeft: 40 }} />
            </div>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" required style={{ paddingLeft: 40 }} />
            </div>
          </div>

          <button type="submit" className="btn btn-full" disabled={loading} style={{ background: '#003580', color: 'white', marginTop: 8 }}>
            {loading ? 'Creating Account...' : <>Register as Vendor <ArrowRight size={16} /></>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#627282' }}>
          Already registered? <Link to="/login?role=vendor" style={{ color: '#003580', fontWeight: 600 }}>Vendor Login</Link>
        </p>
      </div>
    </div>
  );
}
