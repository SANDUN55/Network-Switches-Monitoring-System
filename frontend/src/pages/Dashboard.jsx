import React, { useState, useEffect, useContext } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  ToggleButtonGroup,
  ToggleButton
} from 'react-bootstrap';

import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const statusStyle = {
  UP: { color: 'success', border: '#28a745', bg: '#e9f9ee' },
  DOWN: { color: 'danger', border: '#dc3545', bg: '#fdeaea' },
  WARNING: { color: 'warning', border: '#ffc107', bg: '#fff8e1' },
  MAINTENANCE: { color: 'info', border: '#0dcaf0', bg: '#e7f7fb' }
};

function Dashboard() {
  const { user } = useContext(AuthContext);

  const [view, setView] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');

  const [stats, setStats] = useState({
    total: 0,
    online: 0,
    offline: 0,
    availability: 0
  });

  const [switches, setSwitches] = useState([]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, switchesRes] = await Promise.all([
        api.get('/stats'),
        api.get('/switches')
      ]);

      setStats(statsRes.data);
      setSwitches(switchesRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  // FILTERED DATA
  const filteredSwitches = switches.filter(sw =>
    sw.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sw.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sw.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ background: '#f4f6f9', minHeight: '100vh', padding: '20px' }}>
      <Container>

        {/* HEADER */}
        <div className="mb-4">
          <h2 style={{ fontWeight: 800 }}>University Network Monitor</h2>

          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <p className="text-muted mb-0">
              Welcome, <b>{user?.username}</b> • Live network monitoring system
            </p>

            <div className="d-flex gap-2 mt-2 mt-md-0">
              <a href="/switches" className="btn btn-primary btn-sm">
                Manage Switches
              </a>
              <a href="/alerts" className="btn btn-outline-danger btn-sm">
                Alerts
              </a>
            </div>
          </div>
        </div>

        {/* KPI CARDS */}
        <Row className="g-3 mb-4">
          <Col md={3}><Card className="shadow-sm border-0"><Card.Body><p className="text-muted">Total</p><h3>{stats.total}</h3></Card.Body></Card></Col>
          <Col md={3}><Card className="shadow-sm border-0"><Card.Body><p className="text-muted">Online</p><h3 className="text-success">{stats.online}</h3></Card.Body></Card></Col>
          <Col md={3}><Card className="shadow-sm border-0"><Card.Body><p className="text-muted">Offline</p><h3 className="text-danger">{stats.offline}</h3></Card.Body></Card></Col>
          <Col md={3}><Card className="shadow-sm border-0"><Card.Body><p className="text-muted">Availability</p><h3 className="text-primary">{stats.availability}%</h3></Card.Body></Card></Col>
        </Row>

        {/* MODERN SEARCH BAR */}
        

        {/* VIEW SWITCH */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Switch Monitoring</h5>
<div style={{ display: 'flex', justifyContent: 'right', marginBottom: '15px' }}>
          <div style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>

            {/* GOOGLE STYLE SEARCH ICON */}
            <span
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                pointerEvents: 'none'
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="18"
                width="18"
                viewBox="0 0 24 24"
                fill="#9aa0a6"
              >
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5
                6.5 6.5 0 109.5 16c1.61 0 3.09-.59
                4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zM9.5
                14C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5
                14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
            </span>

            {/* INPUT */}
            <input
              type="text"
              placeholder="Search by name, location or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 40px 12px 38px',
                borderRadius: '30px',
                border: '1px solid #ddd',
                fontSize: '14px',
                outline: 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                transition: '0.2s'
              }}
              onFocus={(e) => {
                e.target.style.border = '1px solid #0d6efd';
                e.target.style.boxShadow = '0 0 0 3px rgba(13,110,253,0.2)';
              }}
              onBlur={(e) => {
                e.target.style.border = '1px solid #ddd';
                e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
              }}
            />

            {/* CLEAR BUTTON */}
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  fontSize: '16px',
                  cursor: 'pointer',
                  color: '#888'
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>
          <div
  style={{
    background: '#e9ecef',
    borderRadius: '30px',
    padding: '4px',
    display: 'flex',
    gap: '4px',
    position: 'relative',
    boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.12)'
  }}
>

  {/* TABLE BUTTON */}
  <button
    onClick={() => setView('table')}
    style={{
      border: 'none',
      borderRadius: '25px',
      padding: '8px 18px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease',

      background: view === 'table'
        ? '#198754'
        : 'transparent',

      color: view === 'table'
        ? '#fff'
        : '#555',

      transform: view === 'table'
        ? 'scale(1.03)'
        : 'scale(1)'
    }}
  >

    {/* Google Material Table Icon */}
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="18"
      width="18"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M3 5h18v2H3V5zm0 6h18v2H3v-2zm0 6h18v2H3v-2z"/>
    </svg>


  </button>


  {/* CARD BUTTON */}
  <button
    onClick={() => setView('card')}
    style={{
      border: 'none',
      borderRadius: '25px',
      padding: '8px 18px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease',

      background: view === 'card'
        ? '#198754'
        : 'transparent',

      color: view === 'card'
        ? '#fff'
        : '#555',

      transform: view === 'card'
        ? 'scale(1.03)'
        : 'scale(1)'
    }}
  >

    {/* Google Material Grid Icon */}
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="18"
      width="18"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/>
    </svg>

    

  </button>

</div>
        </div>

        {/* TABLE VIEW */}
        {view === 'table' && (
          <Card className="shadow-sm border-0">
            <Card.Body>
              <Table hover responsive>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Last Seen</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSwitches.map(sw => (
                    <tr
                      key={sw.id}
                      style={{
                        borderLeft: `5px solid ${statusStyle[sw.status]?.border || '#ccc'}`
                      }}
                    >
                      <td><b>{sw.name}</b></td>
                      <td>{sw.location || '-'}</td>
                      <td>
                        <Badge bg={statusStyle[sw.status]?.color || 'secondary'}>
                          {sw.status}
                        </Badge>
                      </td>
                      <td>
                        {sw.lastSeen
                          ? new Date(sw.lastSeen).toLocaleString()
                          : 'Never'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        )}

        {/* CARD VIEW */}
        {view === 'card' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '12px'
            }}
          >
            {filteredSwitches.map(sw => {
              const isUp = sw.status === 'UP';
              const isDown = sw.status === 'DOWN';

              return (
                <div
                  key={sw.id}
                  style={{
                    background: isUp
                      ? 'linear-gradient(135deg, #e9f9ee, #ffffff)'
                      : isDown
                      ? 'linear-gradient(135deg, #fdeaea, #ffffff)'
                      : '#ffffff',

                    borderLeft: `6px solid ${
                      isUp ? '#28a745' : isDown ? '#dc3545' : '#6c757d'
                    }`,

                    borderRadius: '12px',
                    padding: '12px 10px',
                    textAlign: 'center',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.08)'
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 700 }}>
                    {sw.name}
                  </div>

                  <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                    📍 {sw.location || 'Unknown'}
                  </div>

                  <div
                    style={{
                      marginTop: '8px',
                      fontSize: '11px',
                      fontWeight: 800,
                      color: isUp ? '#28a745' : isDown ? '#dc3545' : '#6c757d'
                    }}
                  >
                    {sw.status}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </Container>
    </div>
  );
}

export default Dashboard;