import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { createBooking, getMyBookings } from '../api';
import toast from 'react-hot-toast';
import { Plus, Plane, Hotel, Car, Ship, Package, X, Clock, CheckCircle, Truck, MapPin, Calendar, Users } from 'lucide-react';

const SERVICE_TYPES = ['Flight', 'Hotel', 'Tour Package', 'Car Rental', 'Cruise'];

const SERVICE_ICONS = {
  Flight: <Plane size={18} />,
  Hotel: <Hotel size={18} />,
  'Tour Package': <Package size={18} />,
  'Car Rental': <Car size={18} />,
  Cruise: <Ship size={18} />,
};

const SERVICE_PRICES = {
  Flight: 8999,
  Hotel: 4999,
  'Tour Package': 19999,
  'Car Rental': 2499,
  Cruise: 35000,
};

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    serviceType: 'Hotel',
    destination: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    specialRequests: '',
  });

  // Fetch bookings on mount
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await getMyBookings();
      setBookings(res.data.bookings);
    } catch (err) {
      toast.error('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  // ── Create Booking ──────────────────────────────────────────────────────────
  const handleBooking = async (e) => {
    e.preventDefault();
    if (!form.destination) { toast.error('Please enter a destination.'); return; }
    setSubmitting(true);
    try {
      const payload = {
        serviceType: form.serviceType,
        serviceDetails: {
          destination: form.destination,
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests: parseInt(form.guests),
          specialRequests: form.specialRequests,
        },
        totalAmount: SERVICE_PRICES[form.serviceType],
      };
      await createBooking(payload);
      toast.success('Booking created! Vendors will accept soon 🎉');
      setShowModal(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusConfig = {
    pending: { label: 'Pending', icon: <Clock size={12} />, class: 'badge-pending' },
    accepted: { label: 'Accepted', icon: <CheckCircle size={12} />, class: 'badge-accepted' },
    delivered: { label: 'Delivered', icon: <Truck size={12} />, class: 'badge-delivered' },
    cancelled: { label: 'Cancelled', icon: <X size={12} />, class: 'badge-cancelled' },
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#003580' }}>Welcome, {user?.name}! 🌍</h1>
          <p style={{ color: '#627282', fontSize: 15 }}>Manage your travel bookings</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-orange" style={{ gap: 8 }}>
          <Plus size={18} /> Book a Service
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Bookings', value: bookings.length, color: '#0071c2' },
          { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: '#e65100' },
          { label: 'Accepted', value: bookings.filter(b => b.status === 'accepted').length, color: '#0071c2' },
          { label: 'Delivered', value: bookings.filter(b => b.status === 'delivered').length, color: '#008009' },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: 13, color: '#627282', marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Bookings list */}
      <h2 style={{ fontSize: 18, fontWeight: 700, color: '#003580', marginBottom: 16 }}>My Bookings</h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#627282' }}>Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Package size={48} color="#9aa5b4" style={{ marginBottom: 12 }} />
          <h3 style={{ color: '#627282', fontWeight: 600 }}>No bookings yet</h3>
          <p style={{ color: '#9aa5b4', marginBottom: 20 }}>Book your first travel service!</p>
          <button onClick={() => setShowModal(true)} className="btn btn-orange">
            <Plus size={16} /> Book Now
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {bookings.map(booking => {
            const status = statusConfig[booking.status] || statusConfig.pending;
            return (
              <div key={booking._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{
                    background: '#e8f3ff',
                    borderRadius: 10,
                    width: 44,
                    height: 44,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0071c2',
                    flexShrink: 0,
                  }}>
                    {SERVICE_ICONS[booking.serviceType]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: '#2d3748' }}>{booking.serviceType}</div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
                      {booking.serviceDetails?.destination && (
                        <span style={{ fontSize: 13, color: '#627282', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} /> {booking.serviceDetails.destination}
                        </span>
                      )}
                      {booking.serviceDetails?.checkIn && (
                        <span style={{ fontSize: 13, color: '#627282', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} /> {new Date(booking.serviceDetails.checkIn).toLocaleDateString()}
                        </span>
                      )}
                      {booking.serviceDetails?.guests && (
                        <span style={{ fontSize: 13, color: '#627282', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Users size={12} /> {booking.serviceDetails.guests} guest(s)
                        </span>
                      )}
                    </div>
                    {booking.vendor && (
                      <div style={{ marginTop: 6, fontSize: 13, color: '#008009', fontWeight: 600 }}>
                        ✅ Vendor: {booking.vendor.businessName || booking.vendor.name}
                      </div>
                    )}
                    <div style={{ marginTop: 4, fontSize: 13, color: '#9aa5b4' }}>
                      {new Date(booking.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, fontSize: 18, color: '#003580', marginBottom: 8 }}>
                    ₹{booking.totalAmount?.toLocaleString()}
                  </div>
                  <span className={`badge ${status.class}`}>{status.icon} {status.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Booking Modal ─────────────────────────────────────────────────────── */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200, padding: 24,
        }} onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div style={{
            background: 'white', borderRadius: 16, padding: '32px',
            width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#003580' }}>Book a Service</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#627282' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleBooking}>
              <div className="form-group">
                <label>Service Type</label>
                <select name="serviceType" value={form.serviceType} onChange={handleChange}>
                  {SERVICE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div style={{ background: '#e8f3ff', borderRadius: 8, padding: '10px 14px', marginBottom: 18, fontSize: 14, color: '#003580', fontWeight: 600 }}>
                💰 Estimated Cost: ₹{SERVICE_PRICES[form.serviceType]?.toLocaleString()}
              </div>

              <div className="form-group">
                <label>Destination</label>
                <input name="destination" value={form.destination} onChange={handleChange} placeholder="e.g. Goa, Paris, Dubai" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Check-in / From</label>
                  <input name="checkIn" type="date" value={form.checkIn} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="form-group">
                  <label>Check-out / To</label>
                  <input name="checkOut" type="date" value={form.checkOut} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label>Number of Guests</label>
                <input name="guests" type="number" min="1" max="20" value={form.guests} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Special Requests (optional)</label>
                <textarea name="specialRequests" value={form.specialRequests} onChange={handleChange} placeholder="Any special requirements..." rows={3} />
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline btn-full">Cancel</button>
                <button type="submit" className="btn btn-orange btn-full" disabled={submitting}>
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
