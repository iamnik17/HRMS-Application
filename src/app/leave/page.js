'use client';
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { leaveAPI } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Link from 'next/link';
import Head from 'next/head';
import Chart from 'react-apexcharts';

export default function LeavePage( ) {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewingLeave, setReviewingLeave] = useState(null);
  const [formData, setFormData] = useState({
    type: 'casual',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [reviewData, setReviewData] = useState({
    status: 'approved',
    comments: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); 

  const PlannedLeave = {
    chart: {
      type: 'radialBar',
      sparkline: { enabled: true },
    },
    plotOptions: {
      radialBar: {
        hollow: { size: '60%' },
        track: {
          background:
            'rgba(220, 53, 69, 0.1)'
        },
        dataLabels: {
          name: { show: false },
          value: {
            fontSize: '15px',
            fontWeight: 600,
            color: '#343a40', // text-dark
            offsetY: 5,
          },
        },
      },
    },
    fill: {
      type: 'solid',
      colors: [ '#dc3545'],
      opacity: 0.85,
    },
    stroke: {
      lineCap: 'round',
    },
    labels: ['Leaves'],
  };

   const count = 1192;
  const total = 1206;
  const percentage = Math.round((count / total) * 100);

  const chartOptions = {
    chart: {
      type: 'radialBar',
      sparkline: {
        enabled: true,
      },
    },
    plotOptions: {
      radialBar: {
        hollow: {
          size: '60%',
        },
        track: {
          background: 'rgba(0, 123, 255, 0.1)', // primary rgba
        },
        dataLabels: {
          name: {
            show: false,
          },
          value: {
            fontSize: '15px',
            fontWeight: 600,
            color: '#343a40', // text-dark
            offsetY: 5,
          },
        },
      },
    },
    fill: {
      type: 'solid',
      colors: ['#0d6efd'], // Bootstrap primary color
      opacity: 0.85,
    },
    stroke: {
      lineCap: 'round',
    },
    labels: ['Presents'],
  };
  

  useEffect(() => {
    fetchLeaves();
    fetchLeaveBalance();
  }, [user]);

  const fetchLeaves = async () => {
    try {
      const response = ['admin', 'super_admin', 'hr'].includes(user?.role)
        ? await leaveAPI.getAllLeaves()
        : await leaveAPI.getMyLeaves();
      setLeaves(response.data.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  };

  const fetchLeaveBalance = async () => {
    try {
      const response = await leaveAPI.getLeaveBalance();
      setLeaveBalance(response.data.data);
    } catch (error) {
      console.error('Error fetching leave balance:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'document' && formData[key]) {
          formDataToSend.append(key, formData[key]);
        } else if (key !== 'document') {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      await leaveAPI.applyLeave(formDataToSend);
      setShowModal(false);
      fetchLeaves();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to apply leave');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await leaveAPI.reviewLeave(reviewingLeave._id, reviewData);
      setShowReviewModal(false);
      fetchLeaves();
      setReviewingLeave(null);
      setReviewData({ status: 'approved', comments: '' });
    } catch (error) {
      alert('Error reviewing leave');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'casual',
      startDate: '',
      endDate: '',
      reason: ''
    });
    setError('');
  };

  const handleChange = (e) => {
    if (e.target.type === 'file') {
      setFormData({ ...formData, [e.target.name]: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleReviewChange = (e) => {
    setReviewData({ ...reviewData, [e.target.name]: e.target.value });
  };

  const openReviewModal = (leave) => {
    setReviewingLeave(leave);
    setShowReviewModal(true);
  };

  const canReviewLeaves = ['admin', 'super_admin', 'hr'].includes(user?.role);

  return (
    <ProtectedRoute>
     <Header/>
      <Head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"></link>
       <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@flaticon/flaticon-uicons/css/all/all.css"
        />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.0.1/css/all.min.css" integrity="sha512-2SwdPD6INVrV/lHTZbO2nodKhrnDdJK9/kg2XD1r9uGqPo1cUbujc+IYdlYdEErWNu69gVcYgdxlmVmzTWnetw==" crossorigin="anonymous" referrerpolicy="no-referrer" />
      </Head>
      <Sidebar />
      <div style={{ marginLeft: '250px', paddingTop: '20px' }} className="app-wrapper">
        <Container>
            <div className="app-page-head d-flex flex-wrap gap-3 align-items-center justify-content-between">
      <div className="clearfix">
        <h1 className="app-page-title">Leaves</h1>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item">
              <Link href="/dashboard">Dashboard</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Leaves
            </li>
          </ol>
        </nav>
      </div>

      <button
        type="button"
        className="btn btn-primary waves-effect waves-light"
        data-bs-toggle="modal"
        data-bs-target="#addLeaveModal"
      >
        <i className="fi fi-rr-plus me-1"></i> Add Leave
      </button>
    </div>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Leave Management</h2>
          <Button variant="primary" onClick={() => setShowModal(true)}>
            Apply Leave
          </Button>
        </div> 
        <div className='row'>
            <div className="col-xxl-3 col-md-6">
      <div className="card card-action action-border-primary">
        <div className="card-body d-flex justify-content-between align-items-center">
          <div className="clearfix ps-2">
            <div className="d-flex text-dark align-items-end gap-1 lh-1 mb-1">
              <span className="fs-2 fw-bold">{count}</span>
              <span className="mb-1">/{total}</span>
            </div>
            <span className="text-primary">Today Presents</span>
          </div>
          <div className="clearfix" style={{ minHeight: '91px' }}>
            <Chart
              options={chartOptions}
              series={[percentage]}
              type="radialBar"
              width="90"
              height="91"
            />
          </div>
        </div>
      </div>
            </div>
                        <div className="col-xxl-3 col-md-6">
      <div className="card card-action action-border-primary">
        <div className="card-body d-flex justify-content-between align-items-center">
          <div className="clearfix ps-2">
            <div className="d-flex text-dark align-items-end gap-1 lh-1 mb-1">
              <span className="fs-2 fw-bold">{count}</span>
              <span className="mb-1">/{total}</span>
            </div>
            <span className="text-primary">Planned Leaves</span>
          </div>
          <div className="clearfix" style={{ minHeight: '91px' }}>
            <Chart
              options={PlannedLeave}
              series={[percentage]}
              type="radialBar"
              width="90"
              height="91"
            />
          </div>
        </div>
      </div>
            </div>
        </div>
        
        {/* Leave Balance */}
        {leaveBalance && (
          <Row className="mb-4">
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>{leaveBalance.balance.sick}</Card.Title>
                  <Card.Text>Sick Leave Balance</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>{leaveBalance.balance.casual}</Card.Title>
                  <Card.Text>Casual Leave Balance</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>{leaveBalance.balance.paid}</Card.Title>
                  <Card.Text>Paid Leave Balance</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {/* Leave Applications */}
        <Card>
          <Card.Header>Leave Applications</Card.Header>
          <Card.Body>
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  {canReviewLeaves && <th>Employee</th>}
                  <th>Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  {canReviewLeaves && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave._id}>
                    {canReviewLeaves && (
                      <td>{leave.user?.firstName} {leave.user?.lastName}</td>
                    )}
                    <td>
                      <Badge bg="info">{leave.type}</Badge>
                    </td>
                    <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td>{leave.days}</td>
                    <td>{leave.reason}</td>
                    <td>
                      <Badge bg={
                        leave.status === 'approved' ? 'success' :
                        leave.status === 'rejected' ? 'danger' : 'warning'
                      }>
                        {leave.status}
                      </Badge>
                    </td>
                    {canReviewLeaves && leave.status === 'pending' && (
                      <td>
                        <Button 
                          size="sm" 
                          variant="outline-primary"
                          onClick={() => openReviewModal(leave)}
                        >
                          Review
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>

        {/* Apply Leave Modal */}
        <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }}>
          <Modal.Header closeButton>
            <Modal.Title>Apply for Leave</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSubmit}>
            <Modal.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form.Group className="mb-3">
                <Form.Label>Leave Type</Form.Label>
                <Form.Select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="paid">Paid Leave</option>
                </Form.Select>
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
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Reason</Form.Label>
                <Form.Control
                  as="textarea"
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Supporting Document (Optional)</Form.Label>
                <Form.Control
                  type="file"
                  name="document"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleChange}
                />
                <Form.Text className="text-muted">
                  Upload medical certificate or other supporting documents (Max 5MB)
                </Form.Text>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Applying...' : 'Apply Leave'}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Review Leave Modal */}
        <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Review Leave Application</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleReview}>
            <Modal.Body>
              {reviewingLeave && (
                <div className="mb-3">
                  <strong>Employee:</strong> {reviewingLeave.user?.firstName} {reviewingLeave.user?.lastName}<br />
                  <strong>Type:</strong> {reviewingLeave.type}<br />
                  <strong>Duration:</strong> {new Date(reviewingLeave.startDate).toLocaleDateString()} - {new Date(reviewingLeave.endDate).toLocaleDateString()}<br />
                  <strong>Reason:</strong> {reviewingLeave.reason}
                </div>
              )}
              <Form.Group className="mb-3">
                <Form.Label>Decision</Form.Label>
                <Form.Select
                  name="status"
                  value={reviewData.status}
                  onChange={handleReviewChange}
                  required
                >
                  <option value="approved">Approve</option>
                  <option value="rejected">Reject</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Comments</Form.Label>
                <Form.Control
                  as="textarea"
                  name="comments"
                  value={reviewData.comments}
                  onChange={handleReviewChange}
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowReviewModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Review'}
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