'use client';
import { Navbar, Nav, NavDropdown, Container, Badge } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { notificationAPI } from '@/lib/api';

export default function AppNavbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const response = await notificationAPI.getNotifications({ limit: 5 });
      setNotifications(response.data.data);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (!user) return null;

  return (
    <Navbar bg="" variant="" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand href="/dashboard">Kiya Login</Navbar.Brand>
        <Navbar.Toggle />
        <Navbar.Collapse>
          <Nav className="me-auto">
            <Nav.Link href="/dashboard">Dashboard</Nav.Link>
            <Nav.Link href="/projects">Projects</Nav.Link>
            <Nav.Link href="/tasks">Tasks</Nav.Link>
            <Nav.Link href="/timesheet">Timesheet</Nav.Link>
            <Nav.Link href="/leave">Leave</Nav.Link>
            <Nav.Link href="/meetings">Meetings</Nav.Link>
            {['admin', 'super_admin', 'hr'].includes(user.role) && (
              <Nav.Link href="/users">Users</Nav.Link>
            )}
          </Nav>
          <Nav>
            <NavDropdown 
              title={
                <>
                  Notifications {unreadCount > 0 && <Badge bg="danger">{unreadCount}</Badge>}
                </>
              }
            >
              {notifications.length > 0 ? (
                notifications.map((notif) => (
                  <NavDropdown.Item key={notif._id} className={!notif.isRead ? 'fw-bold' : ''}>
                    <small className="text-muted">{notif.type}</small><br />
                    {notif.title}
                  </NavDropdown.Item>
                ))
              ) : (
                <NavDropdown.Item>No notifications</NavDropdown.Item>
              )}
              <NavDropdown.Divider />
              <NavDropdown.Item href="/notifications">View All</NavDropdown.Item>
            </NavDropdown>
            <NavDropdown title={`${user.firstName} ${user.lastName}`}>
              <NavDropdown.Item href="/profile">Profile</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout}>Logout</NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}