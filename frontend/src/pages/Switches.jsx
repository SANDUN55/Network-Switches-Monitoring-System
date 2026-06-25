import React, { useState, useEffect, useContext } from 'react';
import {
  Container,
  Card,
  Table,
  Button,
  Form,
  Row,
  Col,
  Badge,
  Modal,
  Alert
} from 'react-bootstrap';

import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const statusStyle = {
  UP: { color: '#28a745', glow: '#28a745' },
  DOWN: { color: '#dc3545', glow: '#dc3545' },
  WARNING: { color: '#ffc107', glow: '#ffc107' },
  MAINTENANCE: { color: '#0dcaf0', glow: '#0dcaf0' }
};

function Switches() {
  const { user } = useContext(AuthContext);

  const [switches, setSwitches] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSwitch, setEditingSwitch] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    ipAddress: '',
    macAddress: '',
    location: '',
    model: '',
    description: '',
    faculty: '',
    building: '',
    floor: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSwitches();
  }, []);

  const fetchSwitches = async () => {
    try {
      const res = await api.get('/switches');
      setSwitches(res.data);
    } catch (err) {
      setError('Failed to load switches');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSwitch) {
        await api.put(`/switches/${editingSwitch.id}`, formData);
        setSuccess('Switch updated successfully');
      } else {
        await api.post('/switches', formData);
        setSuccess('Switch added successfully');
      }

      setShowModal(false);
      resetForm();
      fetchSwitches();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (sw) => {
    setEditingSwitch(sw);
    setFormData(sw);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this switch?')) {
      try {
        await api.delete(`/switches/${id}`);
        setSuccess('Switch deleted successfully');
        fetchSwitches();
      } catch (err) {
        setError('Failed to delete switch');
      }
    }
  };

  const resetForm = () => {
    setEditingSwitch(null);
    setFormData({
      name: '',
      ipAddress: '',
      macAddress: '',
      location: '',
      model: '',
      description: '',
      faculty: '',
      building: '',
      floor: ''
    });
  };

  const filteredSwitches = switches.filter(
    (sw) =>
      sw.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sw.ipAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sw.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ background: '#f4f6f9', minHeight: '100vh', padding: '20px' }}>
      <Container>

        {/* HEADER */}
        <div className="mb-4">
          <h3 style={{ fontWeight: 800 }}>Switch Management</h3>
          <p className="text-muted mb-2">
            Welcome, <b>{user?.username}</b> • Manage network infrastructure
          </p>

          <Button variant="primary" onClick={() => { resetForm(); setShowModal(true); }}>
            + Add New Switch
          </Button>
        </div>

        {/* ALERTS */}
        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

        {/* SEARCH */}
        <Card className="shadow-sm border-0 mb-3">
          <Card.Body>
            <Form.Control
              placeholder="Search switches by name, IP, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                borderRadius: '10px',
                padding: '10px'
              }}
            />
          </Card.Body>
        </Card>

        {/* TABLE */}
        <Card className="shadow-sm border-0">
          <Card.Body style={{ padding: 0 }}>

            <Table hover responsive className="align-middle mb-0">
              <thead style={{ background: '#f8f9fa' }}>
                <tr>
                  <th>Name</th>
                  <th>IP Address</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSwitches.map((sw) => (
                  <tr
                    key={sw.id}
                    style={{
                      borderLeft: `5px solid ${
                        statusStyle[sw.status]?.color || '#ccc'
                      }`
                    }}
                  >
                    <td style={{ fontWeight: 600 }}>{sw.name}</td>
                    <td>{sw.ipAddress}</td>
                    <td className="text-muted">{sw.location || '-'}</td>

                    <td>
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: statusStyle[sw.status]?.color || '#999',
                            boxShadow: `0 0 6px ${
                              statusStyle[sw.status]?.glow || '#999'
                            }`
                          }}
                        />
                        <Badge bg="light" text="dark">
                          {sw.status}
                        </Badge>
                      </span>
                    </td>

                    <td className="text-end">
                      <Button
                        size="sm"
                        variant="outline-warning"
                        className="me-2"
                        onClick={() => handleEdit(sw)}
                      >
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => handleDelete(sw.id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}

                {filteredSwitches.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No switches found
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>

          </Card.Body>
        </Card>

        {/* MODAL */}
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>
              {editingSwitch ? 'Edit Switch' : 'Add New Switch'}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Control
                    placeholder="Switch Name"
                    className="mb-3"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </Col>

                <Col md={6}>
                  <Form.Control
                    placeholder="IP Address"
                    className="mb-3"
                    value={formData.ipAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, ipAddress: e.target.value })
                    }
                    required
                  />
                </Col>
              </Row>

              <Form.Control
                placeholder="Location"
                className="mb-3"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
              />

              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Description"
                className="mb-3"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              <div className="d-flex justify-content-end">
                <Button
                  variant="secondary"
                  className="me-2"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>

                <Button type="submit" variant="primary">
                  {editingSwitch ? 'Update' : 'Add'}
                </Button>
              </div>
            </Form>
          </Modal.Body>
        </Modal>

      </Container>
    </div>
  );
}

export default Switches;