'use client';
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { meetingAPI, userAPI } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';
import CallModal from '@/components/CallModal';

export default function MeetingsPage() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    participants: [],
    scheduledAt: '',
    duration: 60,
    type: 'group',
    agenda: ['']
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [callModal, setCallModal] = useState({ show: false, type: '', user: null });

  useEffect(() => {
    fetchMeetings();
    fetchUsers();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await meetingAPI.getMeetings();
      setMeetings(response.data.data);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getUsers();
      setUsers(response.data.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const meetingData = {
        ...formData,
        agenda: formData.agenda.filter(item => item.trim() !== '')
      };

      if (editingMeeting) {
        await meetingAPI.updateMeeting(editingMeeting._id, meetingData);
      } else {
        await meetingAPI.createMeeting(meetingData);
      }
      setShowModal(false);
      fetchMeetings();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (meeting) => {
    setEditingMeeting(meeting);
    setFormData({
      title: meeting.title,
      description: meeting.description || '',
      participants: meeting.participants?.map(p => p._id) || [],
      scheduledAt: new Date(meeting.scheduledAt).toISOString().slice(0, 16),
      duration: meeting.duration,
      type: meeting.type,
      agenda: meeting.agenda?.length > 0 ? meeting.agenda : ['']
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this meeting?')) {
      try {
        await meetingAPI.deleteMeeting(id);
        fetchMeetings();
      } catch (error) {
        alert('Error deleting meeting');
      }
    }
  };

  const handleJoin = async (id) => {
    try {
      await meetingAPI.joinMeeting(id);
      alert('Joined meeting successfully');
      fetchMeetings();
    } catch (error) {
      alert('Error joining meeting');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      participants: [],
      scheduledAt: '',
      duration: 60,
      type: 'group',
      agenda: ['']
    });
    setEditingMeeting(null);
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'participants') {
      const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
      setFormData({ ...formData, participants: selectedOptions });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleAgendaChange = (index, value) => {
    const newAgenda = [...formData.agenda];
    newAgenda[index] = value;
    setFormData({ ...formData, agenda: newAgenda });
  };

  const addAgendaItem = () => {
    setFormData({ ...formData, agenda: [...formData.agenda, ''] });
  };

  const removeAgendaItem = (index) => {
    const newAgenda = formData.agenda.filter((_, i) => i !== index);
    setFormData({ ...formData, agenda: newAgenda });
  };

  const getStatusBadge = (status) => {
    const variants = {
      scheduled: 'primary',
      ongoing: 'success',
      completed: 'secondary',
      cancelled: 'danger'
    };
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const canManageMeeting = (meeting) => {
    return meeting.organizer._id === user._id || ['admin', 'super_admin'].includes(user?.role);
  };

  return (
    <ProtectedRoute>
      <Sidebar />
      <div style={{ marginLeft: '250px', paddingTop: '20px' }} className="d-none d-lg-block">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Meetings</h2>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Schedule Meeting
            </Button>
          </div>

          <Card>
            <Card.Header>My Meetings</Card.Header>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Organizer</th>
                    <th>Scheduled At</th>
                    <th>Duration</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {meetings.map((meeting) => (
                    <tr key={meeting._id}>
                      <td>{meeting.title}</td>
                      <td>{meeting.organizer?.firstName} {meeting.organizer?.lastName}</td>
                      <td>{new Date(meeting.scheduledAt).toLocaleString()}</td>
                      <td>{meeting.duration} min</td>
                      <td>
                        <Badge bg="info">{meeting.type}</Badge>
                      </td>
                      <td>{getStatusBadge(meeting.status)}</td>
                      <td>
                        {meeting.status === 'scheduled' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="success" 
                              className="me-1"
                              onClick={() => handleJoin(meeting._id)}
                            >
                              Join
                            </Button>
                            <Button 
                              size="sm" 
                              variant="info" 
                              className="me-1"
                              onClick={() => setCallModal({ show: true, type: 'video', user: meeting.organizer })}
                            >
                              📹
                            </Button>
                            <Button 
                              size="sm" 
                              variant="warning" 
                              className="me-1"
                              onClick={() => setCallModal({ show: true, type: 'audio', user: meeting.organizer })}
                            >
                              📞
                            </Button>
                            <Button 
                              size="sm" 
                              variant="secondary" 
                              className="me-1"
                              onClick={() => setCallModal({ show: true, type: 'chat', user: meeting.organizer })}
                            >
                              💬
                            </Button>
                          </>
                        )}
                        {canManageMeeting(meeting) && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline-primary" 
                              className="me-1"
                              onClick={() => handleEdit(meeting)}
                            >
                              Edit
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline-danger"
                              onClick={() => handleDelete(meeting._id)}
                            >
                              Delete
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          {/* Create/Edit Modal */}
          <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>{editingMeeting ? 'Edit Meeting' : 'Schedule Meeting'}</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
              <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form.Group className="mb-3">
                  <Form.Label>Meeting Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Scheduled At</Form.Label>
                      <Form.Control
                        type="datetime-local"
                        name="scheduledAt"
                        value={formData.scheduledAt}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Duration (minutes)</Form.Label>
                      <Form.Control
                        type="number"
                        name="duration"
                        value={formData.duration}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Meeting Type</Form.Label>
                      <Form.Select
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                      >
                        <option value="one_on_one">One-on-One</option>
                        <option value="group">Group</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Participants</Form.Label>
                      <Form.Select
                        name="participants"
                        multiple
                        value={formData.participants}
                        onChange={handleChange}
                        size={4}
                      >
                        {users.map((user) => (
                          <option key={user._id} value={user._id}>
                            {user.firstName} {user.lastName} ({user.email})
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Text className="text-muted">
                        Hold Ctrl/Cmd to select multiple participants
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-3">
                  <Form.Label>Agenda</Form.Label>
                  {formData.agenda.map((item, index) => (
                    <div key={index} className="d-flex mb-2">
                      <Form.Control
                        type="text"
                        value={item}
                        onChange={(e) => handleAgendaChange(index, e.target.value)}
                        placeholder={`Agenda item ${index + 1}`}
                      />
                      {formData.agenda.length > 1 && (
                        <Button 
                          variant="outline-danger" 
                          size="sm" 
                          className="ms-2"
                          onClick={() => removeAgendaItem(index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button variant="outline-primary" size="sm" onClick={addAgendaItem}>
                    Add Agenda Item
                  </Button>
                </Form.Group>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Saving...' : (editingMeeting ? 'Update' : 'Schedule')}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal>

          {/* Call Modal */}
          <CallModal 
            show={callModal.show}
            onHide={() => setCallModal({ show: false, type: '', user: null })}
            callType={callModal.type}
            targetUser={callModal.user}
            currentUser={user}
          />
        </Container>
      </div>
      <div className="d-lg-none" style={{ paddingBottom: '80px' }}>
        <Container>
          {/* Mobile version */}
        </Container>
      </div>
    </ProtectedRoute>
  );
}