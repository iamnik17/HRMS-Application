'use client';
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { timesheetAPI, projectAPI, taskAPI } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function TimesheetPage() {
  const { user } = useAuth();
  const [timesheets, setTimesheets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTimesheet, setEditingTimesheet] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    hours: 0,
    description: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTimesheets();
    fetchProjects();
    fetchTasks();
  }, []);

  const fetchTimesheets = async () => {
    try {
      const response = ['admin', 'super_admin', 'hr'].includes(user?.role)
        ? await timesheetAPI.getAllTimesheets()
        : await timesheetAPI.getTimesheets();
      setTimesheets(response.data.data);
    } catch (error) {
      console.error('Error fetching timesheets:', error);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await projectAPI.getProjects();
      setProjects(response.data.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await taskAPI.getTasks();
      setTasks(response.data.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const timesheetData = {
        weekStartDate: formData.date,
        entries: [{
          date: formData.date,
          project: null,
          task: null,
          hours: formData.hours,
          description: formData.description
        }]
      };
      
      await timesheetAPI.createTimesheet(timesheetData);
      setShowModal(false);
      fetchTimesheets();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTimesheet = async (id) => {
    try {
      await timesheetAPI.submitTimesheet(id);
      fetchTimesheets();
    } catch (error) {
      alert('Error submitting timesheet');
    }
  };

  const handleReviewTimesheet = async (id, status, comments) => {
    try {
      await timesheetAPI.reviewTimesheet(id, { status, comments });
      fetchTimesheets();
    } catch (error) {
      alert('Error reviewing timesheet');
    }
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      hours: 0,
      description: ''
    });
    setEditingTimesheet(null);
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ 
      ...formData, 
      [name]: name === 'hours' ? parseFloat(value) || 0 : value 
    });
  };

  const canReviewTimesheets = ['admin', 'super_admin', 'hr'].includes(user?.role);

  return (
    <ProtectedRoute>
      <Sidebar />
      <div style={{ marginLeft: '250px', paddingTop: '20px' }} className="d-none d-lg-block">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Timesheet</h2>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Log Daily Hours
            </Button>
          </div>

          <Card>
            <Card.Header>Timesheets</Card.Header>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    {canReviewTimesheets && <th>Employee</th>}
                    <th>Week</th>
                    <th>Total Hours</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {timesheets.map((timesheet) => (
                    <tr key={timesheet._id}>
                      {canReviewTimesheets && (
                        <td>{timesheet.user?.firstName} {timesheet.user?.lastName}</td>
                      )}
                      <td>
                        {new Date(timesheet.weekStartDate).toLocaleDateString()} - 
                        {new Date(timesheet.weekEndDate).toLocaleDateString()}
                      </td>
                      <td>{timesheet.totalHours}h</td>
                      <td>
                        <Badge bg={
                          timesheet.status === 'approved' ? 'success' :
                          timesheet.status === 'rejected' ? 'danger' :
                          timesheet.status === 'submitted' ? 'warning' : 'secondary'
                        }>
                          {timesheet.status}
                        </Badge>
                      </td>
                      <td>
                        {timesheet.status === 'draft' && timesheet.user?._id === user._id && (
                          <Button 
                            size="sm" 
                            variant="success" 
                            className="me-2"
                            onClick={() => handleSubmitTimesheet(timesheet._id)}
                          >
                            Submit
                          </Button>
                        )}
                        {canReviewTimesheets && timesheet.status === 'submitted' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline-success" 
                              className="me-2"
                              onClick={() => handleReviewTimesheet(timesheet._id, 'approved', '')}
                            >
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline-danger"
                              onClick={() => handleReviewTimesheet(timesheet._id, 'rejected', 'Rejected')}
                            >
                              Reject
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

          {/* Create Modal */}
          <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }}>
            <Modal.Header closeButton>
              <Modal.Title>Log Daily Hours</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
              <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form.Group className="mb-3">
                  <Form.Label>Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Hours Worked</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    name="hours"
                    value={formData.hours}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Work Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe what you worked on today..."
                  />
                </Form.Group>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Saving...' : 'Save & Submit for Approval'}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal>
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