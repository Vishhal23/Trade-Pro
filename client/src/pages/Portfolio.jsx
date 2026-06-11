// ===========================================
// Trade Pro - Portfolio Page
// ===========================================
// Shows user's holdings, P/L, and portfolio allocation chart

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Badge } from 'react-bootstrap';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { getPortfolio } from '../services/api';
import Navbar from '../components/Navbar';
import Loading from '../components/Loading';
import {
  FiPieChart,
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiBriefcase,
  FiTarget,
} from 'react-icons/fi';

// Register Chart.js components
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await getPortfolio();
        setPortfolio(res.data.data);
      } catch (error) {
        console.error('Error fetching portfolio:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  if (loading) return <Loading message="Loading your portfolio..." />;

  const { holdings = [], summary = {}, balance = 0 } = portfolio || {};

  // Colors for chart
  const chartColors = [
    '#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#3b82f6',
  ];

  // ---- Doughnut Chart (Allocation) ----
  const doughnutData = {
    labels: holdings.length > 0
      ? [...holdings.map((h) => h.stock.symbol), 'Cash']
      : ['Cash'],
    datasets: [
      {
        data: holdings.length > 0
          ? [...holdings.map((h) => h.currentValue), balance]
          : [balance],
        backgroundColor: holdings.length > 0
          ? [...chartColors.slice(0, holdings.length), '#334155']
          : ['#334155'],
        borderColor: 'rgba(22, 22, 58, 0.8)',
        borderWidth: 2,
        hoverBorderWidth: 3,
        hoverBorderColor: '#fff',
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 16,
          font: { size: 12, family: 'Inter' },
          usePointStyle: true,
          pointStyleWidth: 10,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(22, 22, 58, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(99, 102, 241, 0.3)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (ctx) =>
            `${ctx.label}: $${ctx.parsed.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
        },
      },
    },
  };

  // ---- Bar Chart (P/L per stock) ----
  const barData = {
    labels: holdings.map((h) => h.stock.symbol),
    datasets: [
      {
        label: 'Profit / Loss ($)',
        data: holdings.map((h) => h.profitLoss),
        backgroundColor: holdings.map((h) =>
          h.profitLoss >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)'
        ),
        borderColor: holdings.map((h) =>
          h.profitLoss >= 0 ? '#10b981' : '#ef4444'
        ),
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(22, 22, 58, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(99, 102, 241, 0.3)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed.y;
            return `${val >= 0 ? '+' : ''}$${val.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { size: 12, family: 'JetBrains Mono' } },
        grid: { display: false },
      },
      y: {
        ticks: {
          color: '#64748b',
          font: { size: 11 },
          callback: (val) => `$${val}`,
        },
        grid: { color: 'rgba(99, 102, 241, 0.06)' },
      },
    },
  };

  const totalPL = summary.totalProfitLoss || 0;
  const isProfit = totalPL >= 0;

  return (
    <>
      <Navbar />
      <Container className="page-container fade-in">
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>
          <FiPieChart
            style={{ marginRight: '10px', color: 'var(--primary-light)', verticalAlign: '-3px' }}
          />
          My Portfolio
        </h1>

        {/* Summary Stats */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary-light)' }}>
              <FiBriefcase />
            </div>
            <div className="stat-label">Total Portfolio Value</div>
            <div className="stat-value" style={{ color: 'var(--primary-light)' }}>
              ${(summary.totalPortfolioValue || balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
              <FiDollarSign />
            </div>
            <div className="stat-label">Cash Balance</div>
            <div className="stat-value text-profit">
              ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>
              <FiTarget />
            </div>
            <div className="stat-label">Total Invested</div>
            <div className="stat-value" style={{ color: 'var(--warning-light)' }}>
              ${(summary.totalInvestment || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="stat-card">
            <div
              className="stat-icon"
              style={{
                background: isProfit ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: isProfit ? 'var(--success)' : 'var(--danger)',
              }}
            >
              {isProfit ? <FiTrendingUp /> : <FiTrendingDown />}
            </div>
            <div className="stat-label">Total P/L</div>
            <div className={`stat-value ${isProfit ? 'text-profit' : 'text-loss'}`}>
              {isProfit ? '+' : ''}${totalPL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              <span style={{ fontSize: '0.85rem', marginLeft: '6px' }}>
                ({isProfit ? '+' : ''}{summary.totalProfitLossPercent || 0}%)
              </span>
            </div>
          </div>
        </div>

        <Row>
          {/* Portfolio Allocation Chart */}
          <Col lg={5} className="mb-4">
            <Card style={{ height: '100%' }}>
              <Card.Header>
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  📊 Portfolio Allocation
                </h5>
              </Card.Header>
              <Card.Body
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ width: '100%', height: '320px' }}>
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* P/L Bar Chart */}
          <Col lg={7} className="mb-4">
            <Card style={{ height: '100%' }}>
              <Card.Header>
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  📈 Profit / Loss by Stock
                </h5>
              </Card.Header>
              <Card.Body>
                {holdings.length > 0 ? (
                  <div style={{ height: '320px' }}>
                    <Bar data={barData} options={barOptions} />
                  </div>
                ) : (
                  <div
                    style={{
                      height: '320px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <FiBriefcase style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }} />
                      <p>No holdings yet. Start trading!</p>
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Holdings Table */}
        <Card>
          <Card.Header>
            <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
              💼 My Holdings ({holdings.length})
            </h5>
          </Card.Header>
          <Card.Body style={{ padding: holdings.length > 0 ? '0' : '1.5rem' }}>
            {holdings.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <Table hover responsive style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th style={{ textAlign: 'right' }}>Qty</th>
                      <th style={{ textAlign: 'right' }}>Avg. Buy</th>
                      <th style={{ textAlign: 'right' }}>Current</th>
                      <th style={{ textAlign: 'right' }}>Invested</th>
                      <th style={{ textAlign: 'right' }}>Value</th>
                      <th style={{ textAlign: 'right' }}>P/L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h, i) => (
                      <tr
                        key={i}
                        className="stock-row"
                        onClick={() => navigate(`/stock/${h.stock._id}`)}
                      >
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: `${chartColors[i % chartColors.length]}22`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.7rem',
                                fontFamily: 'var(--font-mono)',
                                color: chartColors[i % chartColors.length],
                              }}
                            >
                              {h.stock.symbol}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                {h.stock.name}
                              </div>
                              <div
                                style={{
                                  fontSize: '0.75rem',
                                  color: 'var(--text-muted)',
                                }}
                              >
                                {h.stock.sector}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          {h.quantity}
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          ${h.avgBuyPrice.toFixed(2)}
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          ${h.stock.price.toFixed(2)}
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          ${h.invested.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          ${h.currentValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div>
                            <span
                              className={`mono ${h.profitLoss >= 0 ? 'text-profit' : 'text-loss'}`}
                              style={{ fontWeight: 600 }}
                            >
                              {h.profitLoss >= 0 ? '+' : ''}
                              ${h.profitLoss.toFixed(2)}
                            </span>
                          </div>
                          <Badge
                            bg={h.profitLoss >= 0 ? 'success' : 'danger'}
                            style={{ fontSize: '0.7rem' }}
                          >
                            {h.profitLossPercent >= 0 ? '+' : ''}
                            {h.profitLossPercent}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  padding: '3rem 1rem',
                  color: 'var(--text-muted)',
                }}
              >
                <FiBriefcase style={{ fontSize: '3rem', marginBottom: '1rem' }} />
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  No Holdings Yet
                </h5>
                <p style={{ fontSize: '0.9rem' }}>
                  Head to the dashboard and start trading to build your portfolio!
                </p>
              </div>
            )}
          </Card.Body>
        </Card>
      </Container>
    </>
  );
};

export default Portfolio;
