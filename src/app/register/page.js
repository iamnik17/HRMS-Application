'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Form, Button, Row, Col, Card, Alert } from 'react-bootstrap';
import Image from 'next/image';
import { useAuth } from '@/lib/auth'; // <-- Your auth hook

import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    department: '',
    designation: '',
    employeeId: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { register } = useAuth(); // custom registration function

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    console.log(formData)
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // if (!formData.terms) {
      //   setError('You must agree to the privacy policy & terms.');
      //   return;
      // }

      await register(formData); // Replace with actual API call
      router.push('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-wrapper min-vh-100 px-2"
      style={{
        backgroundImage: 'url(https://gxon.layoutdrop.com/demo/assets/images/auth/auth.webp)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <Row className="g-0 min-vh-100">
        <Col xl={5} lg={6} className="ms-auto px-sm-4 align-self-center py-4">
          <Card className="p-4 p-sm-5 m-auto rounded-4" style={{ maxWidth: '450px' }}>
            <div className="mb-4 text-center">
              <Link href="/" aria-label="GXON logo">
                <Image
                  className="visible-light"
                  src="/assets/images/logo-full.svg"
                  alt="GXON logo"
                  width={160}
                  height={40}
                />
              </Link>
            </div>

            <div className="text-center mb-4">
              <h5 className="mb-1">Welcome to GXON</h5>
              <p>Sign up to create your secure admin account.</p>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>First Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First Name"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Last Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Email Address</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="info@example.com"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="********"
                  required
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Department</Form.Label>
                    <Form.Control
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      placeholder="Department"
                      required
                    />
                  </Form.Group>
                </Col>
                
  <Col md={6}>
    <Form.Group className="mb-3">
      <Form.Label>Designation</Form.Label>
      <Form.Select
        name="designation"
        value={formData.designation}
        onChange={handleChange}
        required
      >
        <option value="">Select Designation</option>
        <option value="hr">HR</option>
        <option value="admin">Admin</option>
        <option value="super_admin">Superadmin</option>
        <option value="employee">Employee</option>
      </Form.Select>
    </Form.Group>
  </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Employee ID</Form.Label>
                <Form.Control
                  type="text"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="EMP1234"
                  required
                />
              </Form.Group>

              {/* <Form.Group className="mb-4">
                <Form.Check
                  type="checkbox"
                  id="termsConditions"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  label={
                    <>
                      I agree to <a href="#">privacy policy & terms</a>
                    </>
                  }
                  required
                />
              </Form.Group> */}

              <div className="mb-3">
                <Button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? 'Registering...' : 'Sign up'}
                </Button>
              </div>

              <p className="mb-5 text-center">
                Already have an account? <Link href="/login">Login here</Link>
              </p>

              <div className="border-bottom position-relative my-3 text-center">
                <span className="px-3 position-absolute translate-middle top-50 start-50 bg-body">
                  Or Continue With
                </span>
              </div>

              <div className="d-flex gap-2 justify-content-center mt-4">
                <Button className="btn-icon rounded-circle" variant="outline-primary">
                  <i className="fab fa-facebook-f"></i>
                </Button>
                <Button className="btn-icon rounded-circle" variant="outline-info">
                  <i className="fab fa-x-twitter"></i>
                </Button>
                <Button className="btn-icon rounded-circle" variant="outline-dark">
                  <i className="fab fa-github"></i>
                </Button>
              </div>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
