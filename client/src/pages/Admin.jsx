// ===========================================
// Trade Pro - Admin Panel Page
// ===========================================
// Admin dashboard with stats, user management, stock management,
// and transaction overview

import { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  Modal,
  Badge,
  Alert,
  Tab,
  Tabs,
} from 'react-bootstrap';
import {
  getAdminStats,
  getAllUsers,
  getAllTransactions,
  getAllStocks,
  createStock,
  updateStock,
  deleteStock,
} from '../services/api';
import Navbar from '../components/Navbar';
import Loading from '../components/Loading';
import {
  FiShield,
  FiUsers,
  FiBarChart2,
  FiActivity,
  FiDollarSign,
  FiPlus,
  FiEdit3,
  FiTrash2,
  FiTrendingUp,
  FiArrowUpCircle,
  FiArrowDownCircle,
} from 'react-icons/fi';

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Stock modal state
  const [showModal, setShowModal] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [stockForm, setStockForm] = useState({
    name: '',
    symbol: '',
    price: '',
    description: '',
    sector: 'Technology',
    marketCap: 'Large Cap',
  });
  const [formMessage, setFormMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  // Fetch all admin data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, usersRes, txRes, stocksRes] = await Promise.all([
          getAdminStats(),
          getAllUsers(),
          getAllTransactions(),
          getAllStocks(),
        ]);
        setStats(statsRes.data.data);
        setUsers(usersRes.data.data);
        setTransactions(txRes.data.data);
        setStocks(stocksRes.data.data);
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Open modal for creating a new stock
  const handleAddStock = () => {
    setEditingStock(null);
    setStockForm({
      name: '',
      symbol: '',
      price: '',
      description: '',
      sector: 'Technology',
      marketCap: 'Large Cap',
    });
    setFormMessage({ type: '', text: '' });
    setShowModal(true);
  };

  // Open modal for editing an existing stock
  const handleEditStock = (stock) => {
    setEditingStock(stock);
    setStockForm({
      name: stock.name,
      symbol: stock.symbol,
      price: stock.price,
      description: stock.description || '',
      sector: stock.sector,
      marketCap: stock.marketCap,
    });
    setFormMessage({ type: '', text: '' });
    setShowModal(true);
  };

  // Handle stock form submission (create or update)
  const handleStockSubmit = async (e) => {
    e.preventDefault();
    setFormMessage({ type: '', text: '' });
    setSubmitting(true);

    try {
      const data = {
        ...stockForm,
        price: parseFloat(stockForm.price),
      };

      if (editingStock) {
        // Update existing stock
        const res = await updateStock(editingStock._id, data);
        setStocks(
          stocks.map((s) => (s._id === editingStock._id ? res.data.data : s))
        );
        setFormMessage({ type: 'success', text: 'Stock updated successfully!' });
      } else {
        // Create new stock
        const res = await createStock(data);
        setStocks([...stocks, res.data.data]);
        setFormMessage({ type: 'success', text: 'Stock created successfully!' });
      }

      setTimeout(() => setShowModal(false), 1000);
    } catch (error) {
      setFormMessage({
        type: 'danger',
        text: error.response?.data?.message || 'Operation failed',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle stock deletion
  const handleDeleteStock = async (stock) => {
    if (!window.confirm(`Are you sure you want to deactivate ${stock.symbol}?`)) {
      return;
    }

    try {
      await deleteStock(stock._id);
      setStocks(stocks.filter((s) => s._id !== stock._id));
    } catch (error) {
      console.error('Error deleting stock:', error);
      alert('Failed to delete stock');
    }
  };

  if (loading) return <Loading message="Loading admin panel..." />;

  return (
    <>
      <Navbar />
      <Container className="page-container fade-in">
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>
          <FiShield
            style={{ marginRight: '10px', color: 'var(--primary-light)', verticalAlign: '-3px' }}
          />
          Admin Panel
        </h1>

        {/* Platform Stats */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary-light)' }}>
              <FiUsers />
            </div>
            <div className="stat-label">Total Users</div>
            <div className="stat-value" style={{ color: 'var(--primary-light)' }}>
              {stats?.totalUsers || 0}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent)' }}>
              <FiBarChart2 />
            </div>
            <div className="stat-label">Active Stocks</div>
            <div className="stat-value" style={{ color: 'var(--accent-light)' }}>
              {stats?.totalStocks || 0}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
              <FiActivity />
            </div>
            <div className="stat-label">Total Transactions</div>
            <div className="stat-value text-profit">
              {stats?.totalTransactions || 0}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>
              <FiDollarSign />
            </div>
            <div className="stat-label">Trading Volume</div>
            <div className="stat-value" style={{ color: 'var(--warning-light)' }}>
              ${(stats?.totalVolume || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          className="mb-4"
          style={{
            borderBottom: '1px solid var(--border)',
          }}
        >
          {/* ---- Stocks Tab ---- */}
          <Tab
            eventKey="overview"
            title={
              <span>
                <FiBarChart2 style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Stocks
              </span>
            }
          >
            <Card className="mt-3">
              <Card.Header
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  Manage Stocks
                </h5>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAddStock}
                  id="add-stock-btn"
                >
                  <FiPlus style={{ marginRight: '4px' }} /> Add Stock
                </Button>
              </Card.Header>
              <Card.Body style={{ padding: 0 }}>
                <div style={{ overflowX: 'auto' }}>
                  <Table hover responsive style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Name</th>
                        <th>Sector</th>
                        <th style={{ textAlign: 'right' }}>Price</th>
                        <th>Cap</th>
                        <th style={{ textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stocks.map((stock) => (
                        <tr key={stock._id}>
                          <td>
                            <span className="stock-symbol">{stock.symbol}</span>
                          </td>
                          <td style={{ fontWeight: 500 }}>{stock.name}</td>
                          <td>
                            <Badge bg="primary">{stock.sector}</Badge>
                          </td>
                          <td className="mono" style={{ textAlign: 'right' }}>
                            ${stock.price.toFixed(2)}
                          </td>
                          <td>
                            <Badge bg="warning">{stock.marketCap}</Badge>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="me-2"
                              onClick={() => handleEditStock(stock)}
                              style={{ padding: '4px 10px' }}
                            >
                              <FiEdit3 size={14} />
                            </Button>
                            <Button
                              variant="outline-light"
                              size="sm"
                              onClick={() => handleDeleteStock(stock)}
                              style={{
                                padding: '4px 10px',
                                color: 'var(--danger)',
                                borderColor: 'rgba(239, 68, 68, 0.3)',
                              }}
                            >
                              <FiTrash2 size={14} />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Tab>

          {/* ---- Users Tab ---- */}
          <Tab
            eventKey="users"
            title={
              <span>
                <FiUsers style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Users
              </span>
            }
          >
            <Card className="mt-3">
              <Card.Header>
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  All Users ({users.length})
                </h5>
              </Card.Header>
              <Card.Body style={{ padding: 0 }}>
                <div style={{ overflowX: 'auto' }}>
                  <Table hover responsive style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th style={{ textAlign: 'right' }}>Balance</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '50%',
                                  background: 'var(--gradient-primary)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  color: 'white',
                                }}
                              >
                                {u.name?.charAt(0)?.toUpperCase()}
                              </div>
                              <span style={{ fontWeight: 600 }}>{u.name}</span>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                          <td>
                            <Badge bg={u.role === 'admin' ? 'warning' : 'primary'}>
                              {u.role.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                            ${u.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            {new Date(u.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Tab>

          {/* ---- Transactions Tab ---- */}
          <Tab
            eventKey="transactions"
            title={
              <span>
                <FiActivity style={{ marginRight: '6px', verticalAlign: '-2px' }} />
                Transactions
              </span>
            }
          >
            <Card className="mt-3">
              <Card.Header>
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  All Transactions ({transactions.length})
                </h5>
              </Card.Header>
              <Card.Body style={{ padding: 0 }}>
                <div style={{ overflowX: 'auto' }}>
                  <Table hover responsive style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Type</th>
                        <th>Stock</th>
                        <th style={{ textAlign: 'right' }}>Qty</th>
                        <th style={{ textAlign: 'right' }}>Price</th>
                        <th style={{ textAlign: 'right' }}>Total</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => (
                        <tr key={tx._id}>
                          <td style={{ fontWeight: 500 }}>
                            {tx.user?.name || 'N/A'}
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {tx.user?.email}
                            </div>
                          </td>
                          <td>
                            <Badge
                              bg={tx.type === 'BUY' ? 'success' : 'danger'}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              {tx.type === 'BUY' ? (
                                <FiArrowDownCircle size={12} />
                              ) : (
                                <FiArrowUpCircle size={12} />
                              )}
                              {tx.type}
                            </Badge>
                          </td>
                          <td>
                            <span className="stock-symbol" style={{ fontSize: '0.85rem' }}>
                              {tx.stock?.symbol}
                            </span>
                          </td>
                          <td className="mono" style={{ textAlign: 'right' }}>
                            {tx.quantity}
                          </td>
                          <td className="mono" style={{ textAlign: 'right' }}>
                            ${tx.pricePerShare.toFixed(2)}
                          </td>
                          <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                            ${tx.totalAmount.toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                            })}
                          </td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            {new Date(tx.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Tab>
        </Tabs>

        {/* Stock Add/Edit Modal */}
        <Modal
          show={showModal}
          onHide={() => setShowModal(false)}
          centered
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title style={{ fontWeight: 700 }}>
              {editingStock ? `Edit ${editingStock.symbol}` : 'Add New Stock'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formMessage.text && (
              <Alert
                variant={formMessage.type}
                style={{
                  background:
                    formMessage.type === 'success'
                      ? 'var(--success-bg)'
                      : 'var(--danger-bg)',
                  color:
                    formMessage.type === 'success'
                      ? 'var(--success-light)'
                      : 'var(--danger-light)',
                  border: `1px solid ${
                    formMessage.type === 'success'
                      ? 'rgba(16, 185, 129, 0.2)'
                      : 'rgba(239, 68, 68, 0.2)'
                  }`,
                }}
              >
                {formMessage.text}
              </Alert>
            )}

            <Form onSubmit={handleStockSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Company Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g., Apple Inc."
                      value={stockForm.name}
                      onChange={(e) =>
                        setStockForm({ ...stockForm, name: e.target.value })
                      }
                      required
                      id="stock-name"
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Symbol</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g., AAPL"
                      value={stockForm.symbol}
                      onChange={(e) =>
                        setStockForm({
                          ...stockForm,
                          symbol: e.target.value.toUpperCase(),
                        })
                      }
                      required
                      maxLength={10}
                      id="stock-symbol"
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Price ($)</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={stockForm.price}
                      onChange={(e) =>
                        setStockForm({ ...stockForm, price: e.target.value })
                      }
                      required
                      id="stock-price"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  placeholder="Brief company description..."
                  value={stockForm.description}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, description: e.target.value })
                  }
                  id="stock-description"
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Sector</Form.Label>
                    <Form.Select
                      value={stockForm.sector}
                      onChange={(e) =>
                        setStockForm({ ...stockForm, sector: e.target.value })
                      }
                      id="stock-sector"
                    >
                      {[
                        'Technology',
                        'Healthcare',
                        'Finance',
                        'Energy',
                        'Consumer',
                        'Industrial',
                        'Utilities',
                        'Real Estate',
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Market Cap</Form.Label>
                    <Form.Select
                      value={stockForm.marketCap}
                      onChange={(e) =>
                        setStockForm({ ...stockForm, marketCap: e.target.value })
                      }
                      id="stock-marketcap"
                    >
                      {['Small Cap', 'Mid Cap', 'Large Cap', 'Mega Cap'].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <Button
                  variant="outline-light"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  id="stock-submit"
                >
                  {submitting ? (
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  ) : null}
                  {editingStock ? 'Update Stock' : 'Create Stock'}
                </Button>
              </div>
            </Form>
          </Modal.Body>
        </Modal>
      </Container>

      {/* Custom tab styling */}
      <style>{`
        .nav-tabs {
          border-bottom: 1px solid var(--border) !important;
        }
        .nav-tabs .nav-link {
          color: var(--text-muted) !important;
          border: none !important;
          padding: 0.75rem 1.25rem !important;
          font-weight: 600 !important;
          border-bottom: 2px solid transparent !important;
          transition: all 0.2s ease !important;
        }
        .nav-tabs .nav-link:hover {
          color: var(--text-primary) !important;
          border-bottom-color: var(--border-hover) !important;
          background: transparent !important;
        }
        .nav-tabs .nav-link.active {
          color: var(--primary-light) !important;
          background: transparent !important;
          border-bottom-color: var(--primary) !important;
        }
      `}</style>
    </>
  );
};

export default Admin;
