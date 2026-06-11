// ===========================================
// Trade Pro - Dashboard Page
// ===========================================
// Displays stock list, balance, and market overview

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Table, Badge, Form } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { getAllStocks } from '../services/api';
import Navbar from '../components/Navbar';
import Loading from '../components/Loading';
import {
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiActivity,
  FiSearch,
  FiBarChart2,
} from 'react-icons/fi';

const Dashboard = () => {
  const [stocks, setStocks] = useState([]);
  const [filteredStocks, setFilteredStocks] = useState([]);
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch stocks on mount
  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const res = await getAllStocks();
        setStocks(res.data.data);
        setFilteredStocks(res.data.data);
      } catch (error) {
        console.error('Error fetching stocks:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStocks();
  }, []);

  // Filter stocks by search term and sector
  useEffect(() => {
    let result = stocks;

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(searchLower) ||
          s.symbol.toLowerCase().includes(searchLower)
      );
    }

    if (sectorFilter !== 'All') {
      result = result.filter((s) => s.sector === sectorFilter);
    }

    setFilteredStocks(result);
  }, [search, sectorFilter, stocks]);

  // Get unique sectors
  const sectors = ['All', ...new Set(stocks.map((s) => s.sector))];

  // Calculate market stats
  const gainers = stocks.filter(
    (s) => s.price > s.previousPrice
  ).length;
  const losers = stocks.filter(
    (s) => s.price < s.previousPrice
  ).length;

  if (loading) return <Loading message="Loading market data..." />;

  return (
    <>
      <Navbar />
      <Container className="page-container fade-in">
        {/* Welcome Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'},{' '}
            <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Here&apos;s what&apos;s happening in the market today
          </p>
        </div>

        {/* Stats Cards */}
        <div className="dashboard-stats">
          {/* Balance Card */}
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}
            >
              <FiDollarSign />
            </div>
            <div className="stat-label">Available Balance</div>
            <div className="stat-value text-profit">
              ${user?.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Total Stocks Card */}
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary-light)' }}
            >
              <FiBarChart2 />
            </div>
            <div className="stat-label">Listed Stocks</div>
            <div className="stat-value" style={{ color: 'var(--primary-light)' }}>
              {stocks.length}
            </div>
          </div>

          {/* Gainers Card */}
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}
            >
              <FiTrendingUp />
            </div>
            <div className="stat-label">Gainers</div>
            <div className="stat-value text-profit">{gainers}</div>
          </div>

          {/* Losers Card */}
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}
            >
              <FiTrendingDown />
            </div>
            <div className="stat-label">Losers</div>
            <div className="stat-value text-loss">{losers}</div>
          </div>
        </div>

        {/* Market Table Section */}
        <div
          className="glass-card"
          style={{ padding: '1.5rem', marginBottom: '2rem' }}
        >
          {/* Header & Filters */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                <FiActivity
                  style={{ marginRight: '8px', color: 'var(--primary-light)', verticalAlign: '-2px' }}
                />
                Live Market
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                Click any stock to view details & trade
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {/* Search */}
              <div style={{ position: 'relative' }}>
                <FiSearch
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    fontSize: '0.9rem',
                  }}
                />
                <Form.Control
                  type="text"
                  placeholder="Search stocks..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ paddingLeft: '36px !important', maxWidth: '220px' }}
                  id="stock-search"
                />
              </div>

              {/* Sector Filter */}
              <Form.Select
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                style={{ maxWidth: '170px' }}
                id="sector-filter"
              >
                {sectors.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>

          {/* Stock Table */}
          <div style={{ overflowX: 'auto' }}>
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Company</th>
                  <th>Sector</th>
                  <th style={{ textAlign: 'right' }}>Price</th>
                  <th style={{ textAlign: 'right' }}>Change</th>
                  <th style={{ textAlign: 'center' }}>Cap</th>
                </tr>
              </thead>
              <tbody>
                {filteredStocks.map((stock) => {
                  const change = stock.price - stock.previousPrice;
                  const changePercent =
                    stock.previousPrice > 0
                      ? ((change / stock.previousPrice) * 100).toFixed(2)
                      : 0;
                  const isPositive = change >= 0;

                  return (
                    <tr
                      key={stock._id}
                      className="stock-row"
                      onClick={() => navigate(`/stock/${stock._id}`)}
                    >
                      <td>
                        <span className="stock-symbol">{stock.symbol}</span>
                      </td>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                        {stock.name}
                      </td>
                      <td>
                        <Badge bg="primary">{stock.sector}</Badge>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className="stock-price">
                          ${stock.price.toFixed(2)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span
                          className={`stock-change ${isPositive ? 'positive' : 'negative'}`}
                        >
                          {isPositive ? '+' : ''}
                          {changePercent}%
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <Badge
                          bg={
                            stock.marketCap === 'Mega Cap'
                              ? 'warning'
                              : stock.marketCap === 'Large Cap'
                              ? 'success'
                              : 'primary'
                          }
                        >
                          {stock.marketCap}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>

            {filteredStocks.length === 0 && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '3rem 1rem',
                  color: 'var(--text-muted)',
                }}
              >
                <FiSearch style={{ fontSize: '2rem', marginBottom: '0.5rem' }} />
                <p>No stocks found matching your criteria</p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </>
  );
};

export default Dashboard;
