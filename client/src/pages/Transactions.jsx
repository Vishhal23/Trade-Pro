// ===========================================
// Trade Pro - Transaction History Page
// ===========================================

import { useState, useEffect } from 'react';
import { Container, Card, Table, Badge } from 'react-bootstrap';
import { getTransactions } from '../services/api';
import Navbar from '../components/Navbar';
import Loading from '../components/Loading';
import { FiClock, FiArrowUpCircle, FiArrowDownCircle } from 'react-icons/fi';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await getTransactions();
        setTransactions(res.data.data);
      } catch (error) {
        console.error('Error fetching transactions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  if (loading) return <Loading message="Loading transaction history..." />;

  return (
    <>
      <Navbar />
      <Container className="page-container fade-in">
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>
          <FiClock
            style={{ marginRight: '10px', color: 'var(--primary-light)', verticalAlign: '-3px' }}
          />
          Transaction History
        </h1>

        <Card>
          <Card.Body style={{ padding: transactions.length > 0 ? '0' : '1.5rem' }}>
            {transactions.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <Table hover responsive style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Stock</th>
                      <th style={{ textAlign: 'right' }}>Qty</th>
                      <th style={{ textAlign: 'right' }}>Price/Share</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                      <th style={{ textAlign: 'right' }}>Balance After</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx._id}>
                        <td>
                          <Badge
                            bg={tx.type === 'BUY' ? 'success' : 'danger'}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '0.4em 0.8em',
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
                          <div>
                            <span
                              className="stock-symbol"
                              style={{ fontSize: '0.85rem' }}
                            >
                              {tx.stock?.symbol}
                            </span>
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {tx.stock?.name}
                            </div>
                          </div>
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          {tx.quantity}
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          ${tx.pricePerShare.toFixed(2)}
                        </td>
                        <td
                          className="mono"
                          style={{
                            textAlign: 'right',
                            fontWeight: 600,
                            color:
                              tx.type === 'BUY'
                                ? 'var(--danger-light)'
                                : 'var(--success-light)',
                          }}
                        >
                          {tx.type === 'BUY' ? '-' : '+'}$
                          {tx.totalAmount.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                          })}
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>
                          ${tx.balanceAfter.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                          })}
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          {new Date(tx.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                          <br />
                          <span style={{ fontSize: '0.75rem' }}>
                            {new Date(tx.createdAt).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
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
                  padding: '4rem 1rem',
                  color: 'var(--text-muted)',
                }}
              >
                <FiClock style={{ fontSize: '3rem', marginBottom: '1rem' }} />
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  No Transactions Yet
                </h5>
                <p style={{ fontSize: '0.9rem' }}>
                  Your buy and sell history will appear here
                </p>
              </div>
            )}
          </Card.Body>
        </Card>
      </Container>
    </>
  );
};

export default Transactions;
