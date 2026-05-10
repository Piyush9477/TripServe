import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plane, Hotel, Car, Ship, Package, ArrowRight, Star, Shield, Headphones } from 'lucide-react';

const services = [
  { icon: <Plane size={32} />, label: 'Flights', color: '#e8f3ff', iconColor: '#0071c2' },
  { icon: <Hotel size={32} />, label: 'Hotels', color: '#fff0e6', iconColor: '#ff6b00' },
  { icon: <Car size={32} />, label: 'Car Rental', color: '#e6f4e7', iconColor: '#008009' },
  { icon: <Ship size={32} />, label: 'Cruises', color: '#f3e8ff', iconColor: '#7c3aed' },
  { icon: <Package size={32} />, label: 'Tour Packages', color: '#fff3e0', iconColor: '#e65100' },
];

const features = [
  { icon: <Star size={24} />, title: 'Best Price Guarantee', desc: 'We match any lower price you find' },
  { icon: <Shield size={24} />, title: 'Secure Booking', desc: 'Your data is safe with 256-bit SSL' },
  { icon: <Headphones size={24} />, title: '24/7 Support', desc: 'We\'re here whenever you need us' },
];

const destinations = [
  { name: 'Goa', img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&h=250&fit=crop', price: '₹8,499' },
  { name: 'Manali', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=250&fit=crop', price: '₹12,999' },
  { name: 'Kerala', img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&h=250&fit=crop', price: '₹15,499' },
  { name: 'Rajasthan', img: 'https://images.unsplash.com/photo-1477587458883-47145ed31074?w=400&h=250&fit=crop', price: '₹10,799' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #003580 0%, #0071c2 60%, #00a6e0 100%)',
        padding: '60px 24px 80px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -40, left: -40, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

        <h1 style={{
          color: 'white',
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 800,
          lineHeight: 1.2,
          marginBottom: 12,
        }}>
          Explore the World with <span style={{ color: '#ffd700' }}>TripServe</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 18, marginBottom: 36, maxWidth: 600, margin: '0 auto 36px' }}>
          Book flights, hotels, tours and more. Trusted vendors, real-time service tracking.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          {user ? (
            <Link
              to={user.role === 'vendor' ? '/vendor/dashboard' : '/customer/dashboard'}
              className="btn"
              style={{ background: '#ffd700', color: '#003580', fontSize: 16, padding: '14px 32px' }}
            >
              Go to Dashboard <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn" style={{ background: '#ffd700', color: '#003580', fontSize: 16, padding: '14px 32px' }}>
                Book Now <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ borderColor: 'rgba(255,255,255,0.5)', color: 'white', padding: '14px 32px' }}>
                Login
              </Link>
            </>
          )}
        </div>

        {/* Service icons row */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 48, flexWrap: 'wrap' }}>
          {services.map(s => (
            <div key={s.label} style={{
              background: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(10px)',
              borderRadius: 12,
              padding: '16px 20px',
              textAlign: 'center',
              color: 'white',
              cursor: 'pointer',
              transition: 'all 0.2s',
              minWidth: 90,
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.22)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
            >
              <div style={{ marginBottom: 6 }}>{s.icon}</div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Popular Destinations ─────────────────────────────────────── */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>
        <h2 style={{ fontSize: 26, fontWeight: 700, color: '#003580', marginBottom: 8 }}>Popular Destinations</h2>
        <p style={{ color: '#627282', marginBottom: 28 }}>Handpicked destinations loved by our travellers</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {destinations.map(dest => (
            <div key={dest.name} style={{
              borderRadius: 12,
              overflow: 'hidden',
              boxShadow: '0 4px 16px rgba(0,53,128,0.12)',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              background: 'white',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <img src={dest.img} alt={dest.name} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
              <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#2d3748' }}>{dest.name}</span>
                <span style={{ color: '#0071c2', fontWeight: 700, fontSize: 15 }}>from {dest.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Why TripServe ────────────────────────────────────────────── */}
      <div style={{ background: '#003580', padding: '48px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ color: 'white', fontSize: 26, fontWeight: 700, marginBottom: 36 }}>Why Choose TripServe?</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
            {features.map(f => (
              <div key={f.title} style={{
                background: 'rgba(255,255,255,0.1)',
                borderRadius: 12,
                padding: 24,
                textAlign: 'center',
                color: 'white',
              }}>
                <div style={{ color: '#ffd700', marginBottom: 12 }}>{f.icon}</div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 14, opacity: 0.8 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      {!user && (
        <div style={{ textAlign: 'center', padding: '60px 24px', background: 'white' }}>
          <h2 style={{ fontSize: 26, fontWeight: 700, color: '#003580', marginBottom: 12 }}>
            Ready to start your journey?
          </h2>
          <p style={{ color: '#627282', marginBottom: 28 }}>Join thousands of happy travellers on TripServe</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to="/signup" className="btn btn-primary" style={{ padding: '14px 32px' }}>
              Customer Sign Up
            </Link>
            <Link to="/vendor/signup" className="btn btn-outline" style={{ padding: '14px 32px' }}>
              Become a Vendor
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
