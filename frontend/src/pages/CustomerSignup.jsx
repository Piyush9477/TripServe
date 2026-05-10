import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { customerSignup, verifyOTP } from '../api';
import toast from 'react-hot-toast';
import { Globe, Mail, Lock, User, ArrowRight, CheckCircle } from 'lucide-react';

/**
 * Customer Signup has TWO steps:
 * Step 1 - Fill in name/email/password → API sends OTP to email
 * Step 2 - Enter OTP → account verified, user is logged in
 */
export default function CustomerSignup() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [demoOtp, setDemoOtp] = useState('');        // shown in demo mode
  const [emailPreviewUrl, setEmailPreviewUrl] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', otp: '' });

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  // ── Step 1: Submit registration ─────────────────────────────────────────────
  const handleSignup = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }
    setLoading(true);
    try {
      const res = await customerSignup({ name: form.name, email: form.email, password: form.password });
      setUserId(res.data.userId);
      setDemoOtp(res.data.demoOtp);           // available in demo mode
      setEmailPreviewUrl(res.data.emailPreviewUrl);
      toast.success('OTP sent! Check your email.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────────
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!form.otp || form.otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP.');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyOTP({ userId, otp: form.otp });
      login(res.data.token, res.data.user);
      toast.success(res.data.message);
      navigate('/customer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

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
        maxWidth: 460,
        boxShadow: '0 20px 60px rgba(0,53,128,0.3)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Globe size={40} color="#0071c2" style={{ marginBottom: 8 }} />
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#003580' }}>
            Join <span style={{ color: '#0071c2' }}>Trip</span><span style={{ color: '#ff6b00' }}>Serve</span>
          </h1>
          <p style={{ color: '#627282', fontSize: 14, marginTop: 4 }}>Create your customer account</p>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28, gap: 8 }}>
          {[1, 2].map((s, i) => (
            <>
              <div key={s} style={{
                width: 32, height: 32, borderRadius: '50%',
                background: step >= s ? '#0071c2' : '#e8edf3',
                color: step >= s ? 'white' : '#9aa5b4',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700,
              }}>
                {step > s ? <CheckCircle size={16} /> : s}
              </div>
              <span style={{ fontSize: 13, color: step >= s ? '#0071c2' : '#9aa5b4', fontWeight: 600 }}>
                {s === 1 ? 'Details' : 'Verify OTP'}
              </span>
              {i === 0 && <div style={{ flex: 1, height: 2, background: step > 1 ? '#0071c2' : '#e8edf3', borderRadius: 2 }} />}
            </>
          ))}
        </div>

        {/* ── STEP 1 FORM ─────────────────────────────────────────────── */}
        {step === 1 && (
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
                <input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required style={{ paddingLeft: 40 }} />
              </div>
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4' }} />
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required style={{ paddingLeft: 40 }} />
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
                <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" required style={{ paddingLeft: 40 }} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Sending OTP...' : <>Send OTP <ArrowRight size={16} /></>}
            </button>
          </form>
        )}

        {/* ── STEP 2 OTP VERIFICATION ───────────────────────────────── */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>
            <div style={{
              background: '#e8f3ff',
              border: '1px solid #0071c2',
              borderRadius: 10,
              padding: 16,
              marginBottom: 24,
              fontSize: 14,
              color: '#003580',
            }}>
              <strong>📧 OTP sent to {form.email}</strong>
              <p style={{ marginTop: 4, color: '#627282' }}>Check your inbox. The OTP expires in 10 minutes.</p>

              {/* Demo mode: show OTP directly */}
              {demoOtp && (
                <div style={{ marginTop: 12, background: '#fff3e0', border: '1px dashed #ff6b00', borderRadius: 8, padding: '10px 14px' }}>
                  <p style={{ fontSize: 13, color: '#e65100', fontWeight: 600 }}>🧪 Demo Mode — Your OTP:</p>
                  <p style={{ fontSize: 28, fontWeight: 800, letterSpacing: 8, color: '#003580', marginTop: 4 }}>{demoOtp}</p>
                  {emailPreviewUrl && (
                    <a href={emailPreviewUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#0071c2' }}>
                      View email preview ↗
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Enter 6-Digit OTP</label>
              <input
                name="otp"
                value={form.otp}
                onChange={handleChange}
                placeholder="• • • • • •"
                maxLength={6}
                required
                style={{ fontSize: 24, textAlign: 'center', letterSpacing: 8, fontWeight: 700 }}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Verifying...' : <>Verify & Create Account <CheckCircle size={16} /></>}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              style={{ background: 'none', border: 'none', color: '#0071c2', cursor: 'pointer', marginTop: 12, width: '100%', textAlign: 'center', fontSize: 14 }}
            >
              ← Back to edit details
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#627282' }}>
          Already have an account? <Link to="/login" style={{ color: '#0071c2', fontWeight: 600 }}>Login</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: 8, fontSize: 14, color: '#627282' }}>
          Are you a vendor? <Link to="/vendor/signup" style={{ color: '#ff6b00', fontWeight: 600 }}>Vendor Signup</Link>
        </p>
      </div>
    </div>
  );
}
