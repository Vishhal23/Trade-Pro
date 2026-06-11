// ===========================================
// Trade Pro - Stock Detail Page
// ===========================================
// Shows stock info, price chart, and buy/sell controls

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, Badge, Alert } from 'react-bootstrap';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { getStockById, buyStock, sellStock } from '../services/api';
import Navbar from '../components/Navbar';
import Loading from '../components/Loading';
import {
  FiArrowLeft,
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiShoppingCart,
  FiMinusCircle,
} from 'react-icons/fi';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

const StockDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateBalance } = useAuth();

  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [tradeType, setTradeType] = useState('buy');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [trading, setTrading] = useState(false);

  // Fetch stock data
  useEffect(() => {
    const fetchStock = async () => {
      try {
        const res = await getStockById(id);
        setStock(res.data.data);
      } catch (error) {
        console.error('Error fetching stock:', error);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStock();
  }, [id, navigate]);

  // Handle trade execution
  const handleTrade = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setTrading(true);

    try {
      const tradeData = { stockId: stock._id, quantity: parseInt(quantity) };
      let res;

      if (tradeType === 'buy') {
        res = await buyStock(tradeData);
      } else {
        res = await sellStock(tradeData);
      }

      setMessage({ type: 'success', text: res.data.message });
      updateBalance(res.data.data.newBalance);
    } catch (error) {
      setMessage({
        type: 'danger',
        text: error.response?.data?.message || 'Trade failed. Please try again.',
      });
    } finally {
      setTrading(false);
    }
  };

  if (loading) return <Loading message="Loading stock data..." />;
  if (!stock) return null;

  // Calculate price change
  const change = stock.price - stock.previousPrice;
  const changePercent =
    stock.previousPrice > 0
      ? ((change / stock.previousPrice) * 100).toFixed(2)
      : 0;
  const isPositive = change >= 0;

  // Total cost/value for current trade
  const totalTradeValue = stock.price * quantity;

  // ---- Chart Configuration ----
  const chartLabels = stock.priceHistory?.map((h) =>
    new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  ) || [];

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: `${stock.symbol} Price`,
        data: stock.priceHistory?.map((h) => h.price) || [],
        borderColor: isPositive ? '#10b981' : '#ef4444',
        backgroundColor: isPositive
          ? 'rgba(16, 185, 129, 0.1)'
          : 'rgba(239, 68, 68, 0.1)',
        borderWidth: 2.5,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: isPositive ? '#10b981' : '#ef4444',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(22, 22, 58, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(99, 102, 241, 0.3)',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (ctx) => `$${ctx.parsed.y.toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { size: 11 } },
        grid: { color: 'rgba(99, 102, 241, 0.06)' },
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

  return (
    <>
      <Navbar />
      <Container className="page-container fade-in">
        {/* Back Button */}
        <Button
          variant="outline-light"
          onClick={() => navigate('/dashboard')}
          className="mb-4"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <FiArrowLeft /> Back to Market
        </Button>

        <Row>
          {/* Left Column - Stock Info & Chart */}
          <Col lg={8} className="mb-4">
            {/* Stock Header */}
            <Card className="mb-4">
              <Card.Body>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
                      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>
                        {stock.name}
                      </h1>
                      <Badge bg="primary" style={{ fontSize: '0.85rem' }}>
                        {stock.symbol}
                      </Badge>
                    </div>
                    <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>
                      {stock.description || `${stock.sector} • ${stock.marketCap}`}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      ${stock.price.toFixed(2)}
                    </div>
                    <span
                      className={`stock-change ${isPositive ? 'positive' : 'negative'}`}
                      style={{ fontSize: '0.95rem' }}
                    >
                      {isPositive ? <FiTrendingUp /> : <FiTrendingDown />}{' '}
                      {isPositive ? '+' : ''}${change.toFixed(2)} ({isPositive ? '+' : ''}
                      {changePercent}%)
                    </span>
                  </div>
                </div>
              </Card.Body>
            </Card>

            {/* Price Chart */}
            <Card>
              <Card.Header>
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  📊 Price History (30 Days)
                </h5>
              </Card.Header>
              <Card.Body>
                <div style={{ height: '350px' }}>
                  <Line data={chartData} options={chartOptions} />
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* Right Column - Trade Panel */}
          <Col lg={4}>
            {/* Trade Card */}
            <Card className="mb-4">
              <Card.Header>
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  💹 Trade {stock.symbol}
                </h5>
              </Card.Header>
              <Card.Body>
                {/* Trade Type Toggle */}
                <div
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  <Button
                    variant={tradeType === 'buy' ? 'success' : 'outline-light'}
                    className="w-50"
                    onClick={() => setTradeType('buy')}
                    id="trade-buy-toggle"
                  >
                    <FiShoppingCart style={{ marginRight: '6px' }} />
                    Buy
                  </Button>
                  <Button
                    variant={tradeType === 'sell' ? 'danger' : 'outline-light'}
                    className="w-50"
                    onClick={() => setTradeType('sell')}
                    id="trade-sell-toggle"
                  >
                    <FiMinusCircle style={{ marginRight: '6px' }} />
                    Sell
                  </Button>
                </div>

                {/* Message */}
                {message.text && (
                  <Alert
                    variant={message.type}
                    style={{
                      background:
                        message.type === 'success'
                          ? 'var(--success-bg)'
                          : 'var(--danger-bg)',
                      color:
                        message.type === 'success'
                          ? 'var(--success-light)'
                          : 'var(--danger-light)',
                      border: `1px solid ${
                        message.type === 'success'
                          ? 'rgba(16, 185, 129, 0.2)'
                          : 'rgba(239, 68, 68, 0.2)'
                      }`,
                      fontSize: '0.85rem',
                    }}
                    dismissible
                    onClose={() => setMessage({ type: '', text: '' })}
                  >
                    {message.text}
                  </Alert>
                )}

                <Form onSubmit={handleTrade}>
                  <Form.Group className="mb-3">
                    <Form.Label>Quantity (shares)</Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                      id="trade-quantity"
                    />
                  </Form.Group>

                  {/* Order Summary */}
                  <div
                    style={{
                      background: 'rgba(99, 102, 241, 0.08)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '0.5rem',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span>Price per share</span>
                      <span className="mono">${stock.price.toFixed(2)}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '0.5rem',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span>Quantity</span>
                      <span className="mono">×{quantity}</span>
                    </div>
                    <hr style={{ borderColor: 'var(--border)', margin: '0.75rem 0' }} />
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontWeight: 700,
                        fontSize: '1.1rem',
                      }}
                    >
                      <span>Total</span>
                      <span
                        className="mono"
                        style={{
                          color:
                            tradeType === 'buy'
                              ? 'var(--danger-light)'
                              : 'var(--success-light)',
                        }}
                      >
                        ${totalTradeValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* Available Balance */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.85rem',
                      color: 'var(--text-muted)',
                      marginBottom: '1rem',
                    }}
                  >
                    <span>
                      <FiDollarSign style={{ verticalAlign: '-2px' }} /> Your Balance
                    </span>
                    <span className="mono" style={{ color: 'var(--success)' }}>
                      ${user?.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <Button
                    type="submit"
                    variant={tradeType === 'buy' ? 'success' : 'danger'}
                    className="w-100"
                    disabled={trading}
                    id="trade-execute"
                    style={{ padding: '0.75rem !important', fontSize: '1rem' }}
                  >
                    {trading ? (
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    ) : null}
                    {tradeType === 'buy'
                      ? `Buy ${quantity} Share${quantity > 1 ? 's' : ''}`
                      : `Sell ${quantity} Share${quantity > 1 ? 's' : ''}`}
                  </Button>
                </Form>
              </Card.Body>
            </Card>

            {/* Stock Info Card */}
            <Card>
              <Card.Header>
                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  📋 Stock Info
                </h5>
              </Card.Header>
              <Card.Body>
                {[
                  { label: 'Sector', value: stock.sector },
                  { label: 'Market Cap', value: stock.marketCap },
                  { label: 'Current Price', value: `$${stock.price.toFixed(2)}` },
                  { label: 'Previous Price', value: `$${stock.previousPrice.toFixed(2)}` },
                  {
                    label: 'Day Change',
                    value: `${isPositive ? '+' : ''}${changePercent}%`,
                    color: isPositive ? 'var(--success)' : 'var(--danger)',
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '0.6rem 0',
                      borderBottom:
                        i < 4 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {item.label}
                    </span>
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        fontFamily: 'var(--font-mono)',
                        color: item.color || 'var(--text-primary)',
                      }}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default StockDetail;
