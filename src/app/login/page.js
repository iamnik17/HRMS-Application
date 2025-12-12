'use client';
import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button ,Toast, ToastContainer } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
// import styles from '../../app/login/style.css'
// import 'bootstrap/dist/css/bootstrap.min.css';
// import '@fortawesome/fontawesome-free/css/all.min.css'
// import '../../app/login/style.css'

export default function LoginPage() {
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const resp = await login(formData);
      console.log(resp);
      setToast({ show: true, message: 'Login successful!', type: 'success' });
      router.push('/dashboard');
    } catch (error) {
      setError(error?.response?.data?.message || 'Login failed');
      setToast({
    show: true,
    message: error?.response?.data?.message || 'Login failed',
    type: 'error',
  });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div
      className="auth-wrapper min-vh-100 px-2"
      style={{
        backgroundImage: 'url(https://gxon.layoutdrop.com/demo/assets/images/auth/auth.webp)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <Row className="g-0 min-vh-100">
        <Col xl={5} lg={6} className="ms-auto px-sm-4 align-self-center py-4">
          <Card className="p-4 p-sm-5 m-auto rounded-4" style={{ maxWidth: '450px' }}>
            <div className="mb-4 text-center">
              <Link href="/" aria-label="GXON logo">
                <Image
                  src="/assets/images/logo-full.svg"
                  alt="GXON Logo"
                  width={160}
                  height={40}
                  className="visible-light"
                />
                <Image
                  src="/assets/images/logo-full-white.svg"
                  alt="GXON Logo White"
                  width={160}
                  height={40}
                  className="visible-dark d-none"
                />
              </Link>
            </div>

            <div className="text-center mb-4">
              <h5 className="mb-1">Welcome to Kiya.ai</h5>
              <p>Sign in to access your secure admin dashboard.</p>
            </div>

            {/* {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )} */}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <Form.Label htmlFor="loginEmail">Email Address</Form.Label>
                <Form.Control
                  type="email"
                  id="loginEmail"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="info@example.com"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label htmlFor="loginPassword">Password</Form.Label>
                <Form.Control
                  type="password"
                  id="loginPassword"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="********"
                  required
                />
              </Form.Group>

              <div className="mb-4 d-flex justify-content-between">
                <Form.Check
                  type="checkbox"
                  id="rememberMe"
                  label="Remember Me"
                  className="mb-0"
                />
                <Link href="/forgot-password">Forgot Password?</Link>
              </div>

              <div className="mb-3">
                <Button 
                  type="submit" 
                  className="btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? 'Logging in...' : 'Login'}
                </Button>
              </div>

              <p className="mb-5 text-center">
                Don’t have an account? <Link href="/register">Sign Up here</Link>
              </p>

              <div className="border-bottom position-relative my-3 text-center">
                <span className="px-3 position-absolute translate-middle top-50 start-50 bg-body">
                  Or Continue With
                </span>
              </div>

              <div className="d-flex gap-2 justify-content-center mt-5">
                <Button className="btn-icon rounded-circle btn-subtle-facebook" variant="outline-primary">
                  <i className="fab fa-facebook-f"></i>
                </Button>
                <Button className="btn-icon rounded-circle btn-subtle-twitter" variant="outline-info">
                  <i className="fab fa-x-twitter"></i>
                </Button>
                <Button className="btn-icon rounded-circle btn-subtle-github" variant="outline-dark">
                  <i className="fab fa-github"></i>
                </Button>
              </div>
            </Form>
          </Card>
        </Col>
      </Row> 

      <ToastContainer position="top-end" className="p-3">
  <Toast
    onClose={() => setToast({ ...toast, show: false })}
    show={toast.show}
    delay={3000}
    autohide
    bg={toast.type === 'success' ? 'success' : 'danger'}
  >
    <Toast.Header>
      <strong className="me-auto">
        {toast.type === 'success' ? '✅ Success' : '❌ Error'}
      </strong>
    </Toast.Header>
    <Toast.Body className="text-white">{toast.message}</Toast.Body>
  </Toast>
</ToastContainer>

    </div>
    
  );
}
