// ===========================================
// Trade-Pro - Register Page
// ===========================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiLock, FiUserPlus, FiCheck } from 'react-icons/fi';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', overflowX: 'hidden', background: '#050505' }}>
      {/* Hero split section - left side */}
      <div
        className="d-none d-lg-flex flex-column justify-content-between p-5"
        style={{
          width: '50%',
          background: 'linear-gradient(135deg, rgba(0, 230, 118, 0.15) 0%, rgba(5, 5, 5, 0.95) 100%), #050505',
          borderRight: '1px solid rgba(0, 230, 118, 0.12)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Glow effects */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          left: '-20%',
          width: '60%',
          height: '60%',
          background: 'radial-gradient(circle, rgba(0, 230, 118, 0.2) 0%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-10%',
          right: '-10%',
          width: '50%',
          height: '50%',
          background: 'radial-gradient(circle, rgba(0, 191, 165, 0.1) 0%, transparent 75%)',
          filter: 'blur(50px)',
          pointerEvents: 'none'
        }} />

        {/* Top brand header */}
        <div className="d-flex align-items-center" style={{ gap: '12px', zIndex: 2 }}>
          <img src="/logo.png" alt="Trade-Pro Logo" style={{ width: '40px', height: '40px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0, 230, 118, 0.2)' }} />
          <span style={{ fontSize: '1.6rem', fontWeight: 900, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em' }}>
            Trade-Pro
          </span>
        </div>

        {/* Middle hero details */}
        <div className="my-auto" style={{ zIndex: 2, maxWidth: '500px' }}>
          <h1 style={{ fontSize: '2.8rem', fontWeight: 900, lineHeight: 1.25, marginBottom: '1.5rem', color: '#ffffff', letterSpacing: '-0.03em' }}>
            Modernize Your Crypto, Forex, And Stocks Trading Business
          </h1>
          
          <ul style={{ listStyle: 'none', padding: 0, margin: '2rem 0 0 0', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <li className="d-flex align-items-center" style={{ gap: '12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(0, 230, 118, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FiCheck style={{ color: 'var(--primary)', fontSize: '1.1rem' }} />
              </div>
              Real-time portfolio and asset management
            </li>
            <li className="d-flex align-items-center" style={{ gap: '12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(0, 230, 118, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FiCheck style={{ color: 'var(--primary)', fontSize: '1.1rem' }} />
              </div>
              15+ major global stocks pre-loaded
            </li>
            <li className="d-flex align-items-center" style={{ gap: '12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(0, 230, 118, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FiCheck style={{ color: 'var(--primary)', fontSize: '1.1rem' }} />
              </div>
              Interactive 30-day price history graphs
            </li>
            <li className="d-flex align-items-center" style={{ gap: '12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(0, 230, 118, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FiCheck style={{ color: 'var(--primary)', fontSize: '1.1rem' }} />
              </div>
              Secure role-based authentication and JWT APIs
            </li>
            <li className="d-flex align-items-center" style={{ gap: '12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(0, 230, 118, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FiCheck style={{ color: 'var(--primary)', fontSize: '1.1rem' }} />
              </div>
              No external database requirements (in-memory db included)
            </li>
          </ul>
        </div>

        {/* Footer */}
        <div style={{ zIndex: 2 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
            &copy; {new Date().getFullYear()} Trade-Pro Inc. All rights reserved.
          </p>
        </div>
      </div>

      {/* Form split section - right side */}
      <div
        style={{
          width: '100%',
          maxWidth: '100%',
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          position: 'relative',
          background: 'radial-gradient(circle at 75% 15%, rgba(0, 230, 118, 0.04) 0%, transparent 60%), #050505',
        }}
      >
        {/* Animated background particles */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: `${Math.random() * 4 + 2}px`,
                height: `${Math.random() * 4 + 2}px`,
                background: `rgba(0, 230, 118, ${Math.random() * 0.2 + 0.05})`,
                borderRadius: '50%',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `float ${Math.random() * 10 + 12}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 4}s`,
              }}
            />
          ))}
        </div>

        <div className="auth-card fade-in" style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '440px' }}>
          {/* Logo (centered for form view) */}
          <div className="auth-logo">
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: 'var(--gradient-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem',
                boxShadow: '0 8px 30px var(--primary-glow)',
                overflow: 'hidden',
              }}
            >
              <img src="/logo.png" alt="Trade-Pro" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <h1>Trade-Pro</h1>
            <p>Create your trading account</p>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert
              variant="danger"
              style={{
                background: 'var(--danger-bg)',
                color: 'var(--danger-light)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                fontSize: '0.9rem',
              }}
            >
              {error}
            </Alert>
          )}

          {/* Register Form */}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>
                <FiUser style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Full Name
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                id="register-name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                <FiMail style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Email Address
              </Form.Label>
              <Form.Control
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                id="register-email"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                <FiLock style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Password
              </Form.Label>
              <Form.Control
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                id="register-password"
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>
                <FiLock style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Confirm Password
              </Form.Label>
              <Form.Control
                type="password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                id="register-confirm-password"
              />
            </Form.Group>

            <Button
              type="submit"
              className="btn-primary w-100 mb-3"
              disabled={loading}
              id="register-submit"
              style={{ padding: '0.75rem !important', fontSize: '1rem' }}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                  ></span>
                  Creating account...
                </>
              ) : (
                <>
                  <FiUserPlus style={{ marginRight: '8px' }} />
                  Create Account
                </>
              )}
            </Button>
          </Form>

          {/* Bonus info */}
          <div
            style={{
              textAlign: 'center',
              margin: '1rem 0',
              padding: '0.75rem',
              background: 'var(--success-bg)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
            }}
          >
            <p
              style={{
                fontSize: '0.85rem',
                color: 'var(--success-light)',
                margin: 0,
                fontWeight: 500,
              }}
            >
              🎉 New accounts get $10,000 in virtual trading funds!
            </p>
          </div>

          {/* Login Link */}
          <p
            style={{
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '0.9rem',
              marginTop: '1rem',
            }}
          >
            Already have an account?{' '}
            <Link
              to="/login"
              style={{
                color: 'var(--primary-light)',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-10px); }
          75% { transform: translateY(-30px) translateX(5px); }
        }
      `}</style>
    </div>
  );
};

export default Register;
