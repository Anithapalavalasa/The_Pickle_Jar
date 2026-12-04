import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import PickleJarIcon from '../components/PickleJarIcon';
import '../pages/AuthAccount.css';

export default function AdminLoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginAdmin(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth-page-wrap">
      <div className="card auth-card">
        <div className="auth-header">
          <span className="auth-crown"><PickleJarIcon size={28} /></span>
          <h1>THE PICKLE JAR Admin</h1>
          <p>Authorized store administrators only. Sign in with your admin credentials.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Admin Password</label>
            <input
              type="password"
              className="form-control"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            <FiLock /> {loading ? 'Verifying...' : 'Access Admin Dashboard'}
          </button>
        </form>

        <p className="auth-footer-link">
          <Link to="/">Return to Customer Storefront</Link>
        </p>
      </div>
    </div>
  );
}
