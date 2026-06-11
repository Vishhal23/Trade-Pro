// ===========================================
// Trade Pro - Navbar Component
// ===========================================
// Main navigation bar with auth-aware links

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Navbar as BSNavbar, Nav, Container, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import {
  FiGrid,
  FiBriefcase,
  FiList,
  FiLock,
  FiLogOut,
  FiDollarSign,
} from 'react-icons/fi';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Helper to check if link is active
  const isActive = (path) => location.pathname === path;

  return (
    <BSNavbar expand="lg" sticky="top" style={{ zIndex: 1000 }}>
      <Container>
        {/* Brand Logo */}
        <BSNavbar.Brand as={Link} to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img
            src="/logo.png"
            alt="Trade-Pro Logo"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              objectFit: 'cover',
            }}
          />
          Trade-Pro
        </BSNavbar.Brand>

        <BSNavbar.Toggle
          aria-controls="navbar-nav"
          style={{
            border: '1px solid var(--border)',
            padding: '4px 8px',
          }}
        >
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: 'var(--text-secondary)',
              margin: '5px 0',
              transition: 'var(--transition-fast)',
            }}
          ></span>
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: 'var(--text-secondary)',
              margin: '5px 0',
            }}
          ></span>
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: 'var(--text-secondary)',
              margin: '5px 0',
            }}
          ></span>
        </BSNavbar.Toggle>

        <BSNavbar.Collapse id="navbar-nav">
          {/* Navigation Links */}
          <Nav className="me-auto">
            <Nav.Link
              as={Link}
              to="/dashboard"
              className={isActive('/dashboard') ? 'active' : ''}
            >
              <FiGrid style={{ marginRight: '6px', verticalAlign: '-2px' }} />
              Dashboard
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/portfolio"
              className={isActive('/portfolio') ? 'active' : ''}
            >
              <FiBriefcase style={{ marginRight: '6px', verticalAlign: '-2px' }} />
              Portfolio
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/transactions"
              className={isActive('/transactions') ? 'active' : ''}
            >
              <FiList style={{ marginRight: '6px', verticalAlign: '-2px' }} />
              History
            </Nav.Link>
            {isAdmin && (
              <Nav.Link
                as={Link}
                to="/admin"
                className={isActive('/admin') ? 'active' : ''}
              >
                <FiLock style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Admin
              </Nav.Link>
            )}
          </Nav>

          {/* Right Side - Balance & User */}
          <Nav className="align-items-center" style={{ gap: '12px' }}>
            {/* Balance Display */}
            <div
              style={{
                background: 'rgba(0, 230, 118, 0.1)',
                border: '1px solid rgba(0, 230, 118, 0.2)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <FiDollarSign style={{ color: 'var(--success)' }} />
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600,
                  color: 'var(--success-light)',
                  fontSize: '0.9rem',
                }}
              >
                {user?.balance?.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>

            {/* User Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'var(--gradient-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#050505',
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}
                >
                  {user?.name}
                </div>
                {isAdmin && (
                  <Badge bg="primary" style={{ fontSize: '0.6rem' }}>
                    ADMIN
                  </Badge>
                )}
              </div>
            </div>

            {/* Logout Button */}
            <Button
              variant="outline-light"
              size="sm"
              onClick={handleLogout}
              style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <FiLogOut />
              Logout
            </Button>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;
