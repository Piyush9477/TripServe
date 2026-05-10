import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getVendorDashboard, acceptBooking, deliverBooking } from '../api';
import toast from 'react-hot-toast';
import { CheckCircle, Truck, Clock, MapPin, Calendar, Users, RefreshCw, Plane, Hotel, Car, Ship, Package } from 'lucide-react';

const SERVICE_ICONS = {
  Flight: <Plane size={18} />,
  Hotel: <Hotel size={18} />,
  'Tour Package': <Package size={18} />,
  'Car Rental': <Car size={18} />,
  Cruise: <Ship size={18} />,
};

export default function VendorDashboard() {
  const { user } = useAuth();
  const [myBookings, setMyBookings] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending'); // 'pending' | 'mine'
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getVendorDashboard();
      setMyBookings(res.data.myBookings);
      setPendingBookings(res.data.pendingBookings);
    } catch (err) {
      toast.error('Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (bookingId) => {
    setActionLoading(bookingId);
    try {
      await acceptBooking(bookingId);
      toast.success('Booking accepted! 🎉');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept booking.');
    } finally {
      setActionLoading('');
    }
  };

  const handleDeliver = async (bookingId) => {
    setActionLoading(bookingId);
    try {
      await deliverBooking(bookingId);
      toast.success('Service marked as delivered! ✅');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setActionLoading('');
    }
  };

  const BookingCard = ({ booking, showActions }) => (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 14 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <div style={{ background: '#e8f3ff', borderRadius: 10, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0071c2', flexShrink: 0 }}>
          {SERVICE_ICONS[booking.serviceType] || <Package size={18} />}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#2d3748' }}>{booking.serviceType}</div>
          <div style={{ fontSize: 13, color: '#0071c2', fontWeight: 600, marginBottom: 4 }}>
            👤 {booking.customer?.name} ({booking.customer?.email})
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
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
          {booking.serviceDetails?.specialRequests && (
            <div style={{ fontSize: 13, color: '#9aa5b4', marginTop: 4, fontStyle: 'italic' }}>
              "{booking.serviceDetails.specialRequests}"
            </div>
          )}
          <div style={{ fontSize: 12, color: '#9aa5b4', marginTop: 4 }}>
            Booked: {new Date(booking.createdAt).toLocaleString()}
          </div>
        </div>
      </div>
      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
        <div style={{ fontWeight: 800, fontSize: 18, color: '#003580' }}>₹{booking.totalAmount?.toLocaleString()}</div>

        <span className={`badge badge-${booking.status}`}>
          {booking.status === 'pending' && <><Clock size={12} /> Pending</>}
          {booking.status === 'accepted' && <><CheckCircle size={12} /> Accepted</>}
          {booking.status === 'delivered' && <><Truck size={12} /> Delivered</>}
        </span>

        {showActions && (
          <>
            {booking.status === 'pending' && (
              <button
                onClick={() => handleAccept(booking._id)}
                disabled={actionLoading === booking._id}
                className="btn btn-primary btn-sm"
              >
                {actionLoading === booking._id ? 'Processing...' : <><CheckCircle size={14} /> Accept</>}
              </button>
            )}
            {booking.status === 'accepted' && (
              <button
                onClick={() => handleDeliver(booking._id)}
                disabled={actionLoading === booking._id}
                className="btn btn-green btn-sm"
              >
                {actionLoading === booking._id ? 'Processing...' : <><Truck size={14} /> Mark Delivered</>}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#003580' }}>Vendor Dashboard 🏢</h1>
          <p style={{ color: '#627282', fontSize: 15 }}>{user?.businessName} — {user?.serviceType}</p>
        </div>
        <button onClick={fetchData} className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 28, marginTop: 20 }}>
        {[
          { label: 'Available', value: pendingBookings.length, color: '#e65100' },
          { label: 'My Active', value: myBookings.filter(b => b.status === 'accepted').length, color: '#0071c2' },
          { label: 'Delivered', value: myBookings.filter(b => b.status === 'delivered').length, color: '#008009' },
          { label: 'Total Earned', value: `₹${myBookings.filter(b => b.status === 'delivered').reduce((sum, b) => sum + b.totalAmount, 0).toLocaleString()}`, color: '#7c3aed' },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
            <div style={{ fontSize: stat.label === 'Total Earned' ? 18 : 28, fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: 13, color: '#627282', marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: '#f5f7fa', borderRadius: 10, padding: 4, marginBottom: 24, width: 'fit-content' }}>
        <button onClick={() => setTab('pending')} style={{
          padding: '10px 20px', border: 'none', borderRadius: 8, cursor: 'pointer',
          fontFamily: 'Poppins', fontWeight: 600, fontSize: 14,
          background: tab === 'pending' ? '#ff6b00' : 'transparent',
          color: tab === 'pending' ? 'white' : '#627282',
          transition: 'all 0.2s',
        }}>
          Available Bookings ({pendingBookings.length})
        </button>
        <button onClick={() => setTab('mine')} style={{
          padding: '10px 20px', border: 'none', borderRadius: 8, cursor: 'pointer',
          fontFamily: 'Poppins', fontWeight: 600, fontSize: 14,
          background: tab === 'mine' ? '#003580' : 'transparent',
          color: tab === 'mine' ? 'white' : '#627282',
          transition: 'all 0.2s',
        }}>
          My Bookings ({myBookings.length})
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#627282' }}>Loading...</div>
      ) : tab === 'pending' ? (
        pendingBookings.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <Clock size={48} color="#9aa5b4" style={{ marginBottom: 12 }} />
            <h3 style={{ color: '#627282' }}>No pending bookings available</h3>
            <p style={{ color: '#9aa5b4' }}>New bookings from customers will appear here</p>
          </div>
        ) : (
          pendingBookings.map(b => <BookingCard key={b._id} booking={b} showActions={true} />)
        )
      ) : (
        myBookings.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <Package size={48} color="#9aa5b4" style={{ marginBottom: 12 }} />
            <h3 style={{ color: '#627282' }}>No bookings accepted yet</h3>
            <p style={{ color: '#9aa5b4' }}>Accept bookings from the "Available" tab</p>
          </div>
        ) : (
          myBookings.map(b => <BookingCard key={b._id} booking={b} showActions={true} />)
        )
      )}
    </div>
  );
}
