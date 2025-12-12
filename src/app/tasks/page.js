'use client';
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { taskAPI, projectAPI, userAPI } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    assignedTo: '',
    priority: 'medium',
    status: 'todo',
    dueDate: '',
    estimatedHours: 0
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTasks();
    fetchProjects();
    if (['admin', 'super_admin', 'hr'].includes(user?.role)) {
      fetchUsers();
    }
  }, [user]);

  const fetchTasks = async () => {
    try {
      const response = await taskAPI.getTasks();
      setTasks(response.data.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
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
      if (editingTask) {
        await taskAPI.updateTask(editingTask._id, formData);
      } else {
        await taskAPI.createTask(formData);
      }
      setShowModal(false);
      fetchTasks();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      project: task.project?._id || '',
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      estimatedHours: task.estimatedHours || 0
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.deleteTask(id);
        fetchTasks();
      } catch (error) {
        alert('Error deleting task');
      }
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskAPI.updateTask(taskId, { status: newStatus });
      fetchTasks();
    } catch (error) {
      alert('Error updating task status');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      project: '',
      assignedTo: '',
      priority: 'medium',
      status: 'todo',
      dueDate: '',
      estimatedHours: 0
    });
    setEditingTask(null);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getStatusBadge = (status) => {
    const variants = {
      todo: 'secondary',
      in_progress: 'warning',
      review: 'info',
      completed: 'success'
    };
    return <Badge bg={variants[status]}>{status.replace('_', ' ')}</Badge>;
  };

  const getPriorityBadge = (priority) => {
    const variants = {
      low: 'info',
      medium: 'warning',
      high: 'danger',
      critical: 'dark'
    };
    return <Badge bg={variants[priority]}>{priority}</Badge>;
  };

  const canManageTasks = ['admin', 'super_admin', 'hr'].includes(user?.role);

  return (
    <ProtectedRoute>
      <Sidebar />
      <div style={{ marginLeft: '250px', paddingTop: '20px' }} className="d-none d-lg-block">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Tasks</h2>
            {canManageTasks && (
              <Button variant="primary" onClick={() => setShowModal(true)}>
                Create Task
              </Button>
            )}
          </div>

          <Card>
            <Card.Header>Task List</Card.Header>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Project</th>
                    <th>Assigned To</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task._id}>
                      <td>{task.title}</td>
                      <td>{task.project?.name}</td>
                      <td>{task.assignedTo?.firstName} {task.assignedTo?.lastName}</td>
                      <td>{getPriorityBadge(task.priority)}</td>
                      <td>{getStatusBadge(task.status)}</td>
                      <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}</td>
                      <td>
                        {task.assignedTo?._id === user._id && (
                          <div className="btn-group me-2" role="group">
                            <Button 
                              size="sm" 
                              variant="outline-secondary"
                              onClick={() => handleStatusChange(task._id, 'todo')}
                              disabled={task.status === 'todo'}
                            >
                              Todo
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline-warning"
                              onClick={() => handleStatusChange(task._id, 'in_progress')}
                              disabled={task.status === 'in_progress'}
                            >
                              In Progress
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline-success"
                              onClick={() => handleStatusChange(task._id, 'completed')}
                              disabled={task.status === 'completed'}
                            >
                              Complete
                            </Button>
                          </div>
                        )}
                        {canManageTasks && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline-primary" 
                              className="me-2"
                              onClick={() => handleEdit(task)}
                            >
                              Edit
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline-danger"
                              onClick={() => handleDelete(task._id)}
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
              <Modal.Title>{editingTask ? 'Edit Task' : 'Create Task'}</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
              <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form.Group className="mb-3">
                  <Form.Label>Task Title</Form.Label>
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
                      <Form.Label>Project</Form.Label>
                      <Form.Select
                        name="project"
                        value={formData.project}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Project</option>
                        {projects.map((project) => (
                          <option key={project._id} value={project._id}>
                            {project.name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Assign To</Form.Label>
                      <Form.Select
                        name="assignedTo"
                        value={formData.assignedTo}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select User</option>
                        {users.map((user) => (
                          <option key={user._id} value={user._id}>
                            {user.firstName} {user.lastName}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={4}>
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
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="todo">Todo</option>
                        <option value="in_progress">In Progress</option>
                        <option value="review">Review</option>
                        <option value="completed">Completed</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Estimated Hours</Form.Label>
                      <Form.Control
                        type="number"
                        name="estimatedHours"
                        value={formData.estimatedHours}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-3">
                  <Form.Label>Due Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Saving...' : (editingTask ? 'Update' : 'Create')}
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