import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Table, Badge, Form, Button, Alert } from 'react-bootstrap';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

function Alerts() {
  const { user } = useContext(AuthContext);
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all'); // all, DOWN, UP, WARNING
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/alerts');
      setAlerts(res.data);
    } catch (err) {
      console.error('Failed to fetch alerts', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAlerts = alerts
    .filter(alert => {
      if (filter === 'all') return true;
      return alert.eventType === filter;
    })
    .filter(alert => 
      alert.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.switch?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const getBadgeColor = (type) => {
    switch (type) {
      case 'DOWN': return 'danger';
      case 'UP': return 'success';
      case 'WARNING': return 'warning';
      default: return 'secondary';
    }
  };

  return (
    <Container className="mt-4">
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h4>Event History & Alerts</h4>
            <Button variant="outline-primary" onClick={fetchAlerts}>
              Refresh
            </Button>
          </div>
        </Card.Header>

        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Control
                type="text"
                placeholder="Search alerts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </Col>
            <Col md={6}>
              <Form.Select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All Events</option>
                <option value="DOWN">Down Alerts</option>
                <option value="UP">Up Resolutions</option>
                <option value="WARNING">Warnings</option>
              </Form.Select>
            </Col>
          </Row>

          {loading ? (
            <p>Loading alerts...</p>
          ) : (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Switch Name</th>
                  <th>Event</th>
                  <th>Message</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {filteredAlerts.length > 0 ? (
                  filteredAlerts.map((alert) => (
                    <tr key={alert.id}>
                      <td>{new Date(alert.createdAt).toLocaleString()}</td>
                      <td><strong>{alert.switch?.name || 'Unknown'}</strong></td>
                      <td>
                        <Badge bg={getBadgeColor(alert.eventType)}>
                          {alert.eventType}
                        </Badge>
                      </td>
                      <td>{alert.message}</td>
                      <td>{alert.switch?.ipAddress}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      No alerts found
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <div className="mt-3 text-muted small">
        <p>
          • System automatically logs status changes (DOWN → UP)<br />
          • Email notifications are sent when status changes
        </p>
      </div>
    </Container>
  );
}

export default Alerts;