'use client';
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { projectAPI, userAPI } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    priority: 'medium',
    members: []
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProjects();
    if (['admin', 'super_admin', 'hr'].includes(user?.role)) {
      fetchUsers();
    }
  }, [user]);

  const fetchProjects = async () => {
    try {
      const response = await projectAPI.getProjects();
      setProjects(response.data.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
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
      if (editingProject) {
        await projectAPI.updateProject(editingProject._id, formData);
      } else {
        await projectAPI.createProject(formData);
      }
      setShowModal(false);
      fetchProjects();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description || '',
      startDate: project.startDate?.split('T')[0] || '',
      endDate: project.endDate?.split('T')[0] || '',
      priority: project.priority,
      members: project.members || []
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this project?')) {
      try {
        await projectAPI.deleteProject(id);
        fetchProjects();
      } catch (error) {
        alert('Error deleting project');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      priority: 'medium',
      members: []
    });
    setEditingProject(null);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const canManageProjects = ['admin', 'super_admin', 'hr'].includes(user?.role);

  return (
    <ProtectedRoute>
      <Sidebar />
      <div style={{ marginLeft: '250px', paddingTop: '20px' }} className="d-none d-lg-block">
        <Container>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Projects</h2>
          {canManageProjects && (
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Create Project
            </Button>
          )}
        </div>

        <Row>
          {projects.map((project) => (
            <Col md={6} lg={4} key={project._id} className="mb-3">
              <Card>
                <Card.Body>
                  <Card.Title>{project.name}</Card.Title>
                  <Card.Text>{project.description}</Card.Text>
                  <div className="mb-2">
                    <span className={`badge bg-${
                      project.status === 'active' ? 'success' :
                      project.status === 'completed' ? 'primary' : 'secondary'
                    } me-2`}>
                      {project.status}
                    </span>
                    <span className={`badge bg-${
                      project.priority === 'high' ? 'danger' :
                      project.priority === 'medium' ? 'warning' : 'info'
                    }`}>
                      {project.priority}
                    </span>
                  </div>
                  <small className="text-muted">
                    Start: {new Date(project.startDate).toLocaleDateString()}
                  </small>
                  {canManageProjects && (
                    <div className="mt-2">
                      <Button 
                        size="sm" 
                        variant="outline-primary" 
                        className="me-2"
                        onClick={() => handleEdit(project)}
                      >
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline-danger"
                        onClick={() => handleDelete(project._id)}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Create/Edit Modal */}
        <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }}>
          <Modal.Header closeButton>
            <Modal.Title>{editingProject ? 'Edit Project' : 'Create Project'}</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSubmit}>
            <Modal.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form.Group className="mb-3">
                <Form.Label>Project Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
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
              <Form.Group className="mb-3">
                <Form.Label>Start Date</Form.Label>
                <Form.Control
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>End Date</Form.Label>
                <Form.Control
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Priority</Form.Label>
                <Form.Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </Form.Select>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Saving...' : (editingProject ? 'Update' : 'Create')}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
        </Container>
      </div>
      <div className="d-lg-none" style={{ paddingBottom: '80px' }}>
        <Container>
          {/* Mobile version - same content */}
        </Container>
      </div>
    </ProtectedRoute>
  );
}