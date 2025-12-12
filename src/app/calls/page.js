'use client';
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, InputGroup, ListGroup, Badge } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { userAPI } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';
import CallModal from '@/components/CallModal';

export default function CallsPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [callModal, setCallModal] = useState({ show: false, type: '', user: null });
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [activeCall, setActiveCall] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (users.length > 0) {
      simulateOnlineUsers();
      const interval = setInterval(simulateOnlineUsers, 30000);
      return () => clearInterval(interval);
    }
  }, [users]);

  const simulateOnlineUsers = () => {
    if (users.length > 0) {
      const randomOnlineUsers = new Set();
      users.forEach(user => {
        if (Math.random() > 0.3) {
          randomOnlineUsers.add(user._id);
        }
      });
      setOnlineUsers(randomOnlineUsers);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getUsers({ limit: 100 });
      console.log('API Response:', response);
      const allUsers = response.data?.data || response.data || [];
      console.log('All users:', allUsers);
      const filteredUsers = allUsers.filter(u => u._id !== user?._id);
      console.log('Filtered users:', filteredUsers);
      setUsers(filteredUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      // Fallback: create dummy users for testing
      const dummyUsers = [
        { _id: '1', firstName: 'John', lastName: 'Doe', email: 'john@test.com', department: 'IT' },
        { _id: '2', firstName: 'Jane', lastName: 'Smith', email: 'jane@test.com', department: 'HR' },
        { _id: '3', firstName: 'Bob', lastName: 'Johnson', email: 'bob@test.com', department: 'Finance' }
      ];
      setUsers(dummyUsers);
    }
  };

  const filteredUsers = users.filter(u => 
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startCall = (targetUser, type) => {
    setCallModal({ show: true, type, user: targetUser });
    setActiveCall({ user: targetUser, type, startTime: new Date() });
  };

  const endCall = () => {
    setCallModal({ show: false, type: '', user: null });
    setActiveCall(null);
  };

  const getOnlineStatus = (userId) => {
    return onlineUsers.has(userId);
  };

  return (
    <ProtectedRoute>
      <Sidebar />
      <div style={{ marginLeft: '250px', paddingTop: '20px' }} className="d-none d-lg-block">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>📞 Calls & Communication</h2>
            {activeCall && (
              <Badge bg="success" className="fs-6">
                🔴 In call with {activeCall.user.firstName} ({activeCall.type})
              </Badge>
            )}
          </div>
          
          <Row>
            <Col md={8}>
              <Card>
                <Card.Header>
                  <div className="d-flex justify-content-between align-items-center">
                    <span>Team Members</span>
                    <InputGroup style={{ width: '300px' }}>
                      <Form.Control
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </InputGroup>
                  </div>
                </Card.Header>
                <Card.Body style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  <ListGroup variant="flush">
                    {filteredUsers.map((targetUser) => (
                      <ListGroup.Item key={targetUser._id} className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center">
                          <div className="position-relative me-3">
                            <div 
                              className="rounded-circle bg-secondary d-flex align-items-center justify-content-center"
                              style={{ width: '40px', height: '40px', fontSize: '20px' }}
                            >
                              👤
                            </div>
                            <span 
                              className={`position-absolute bottom-0 end-0 rounded-circle ${
                                getOnlineStatus(targetUser._id) ? 'bg-success' : 'bg-secondary'
                              }`}
                              style={{ width: '12px', height: '12px', border: '2px solid white' }}
                            />
                          </div>
                          <div>
                            <div className="fw-bold d-flex align-items-center">
                              {targetUser.firstName} {targetUser.lastName}
                              {getOnlineStatus(targetUser._id) && (
                                <Badge bg="success" className="ms-2" style={{ fontSize: '10px' }}>Online</Badge>
                              )}
                            </div>
                            <small className="text-muted">{targetUser.email} • {targetUser.department}</small>
                          </div>
                        </div>
                        <div>
                          <Button 
                            size="sm" 
                            variant={getOnlineStatus(targetUser._id) ? "success" : "outline-success"}
                            className="me-1"
                            onClick={() => startCall(targetUser, 'video')}
                            title="Video Call"
                            disabled={!getOnlineStatus(targetUser._id)}
                          >
                            📹
                          </Button>
                          <Button 
                            size="sm" 
                            variant={getOnlineStatus(targetUser._id) ? "primary" : "outline-primary"}
                            className="me-1"
                            onClick={() => startCall(targetUser, 'audio')}
                            title="Audio Call"
                            disabled={!getOnlineStatus(targetUser._id)}
                          >
                            📞
                          </Button>
                          <Button 
                            size="sm" 
                            variant={getOnlineStatus(targetUser._id) ? "info" : "outline-info"}
                            onClick={() => startCall(targetUser, 'chat')}
                            title="Chat"
                            disabled={!getOnlineStatus(targetUser._id)}
                          >
                            💬
                          </Button>
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                  {filteredUsers.length === 0 && (
                    <div className="text-center text-muted py-4">
                      {searchTerm ? 'No users found matching your search.' : 'Loading team members...'}
                      <div className="mt-2">
                        <small>Total users loaded: {users.length}</small>
                      </div>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4}>
              <Card className="mb-3">
                <Card.Header>
                  <div className="d-flex justify-content-between align-items-center">
                    <span>Online Members</span>
                    <Badge bg="success">{onlineUsers.size}</Badge>
                  </div>
                </Card.Header>
                <Card.Body style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {Array.from(onlineUsers).map(userId => {
                    const onlineUser = users.find(u => u._id === userId);
                    return onlineUser ? (
                      <div key={userId} className="d-flex align-items-center mb-2">
                        <div className="position-relative me-2">
                          <div 
                            className="rounded-circle bg-secondary d-flex align-items-center justify-content-center"
                            style={{ width: '30px', height: '30px', fontSize: '14px' }}
                          >
                            👤
                          </div>
                          <span 
                            className="position-absolute bottom-0 end-0 rounded-circle bg-success"
                            style={{ width: '8px', height: '8px', border: '1px solid white' }}
                          />
                        </div>
                        <div>
                          <div className="fw-bold" style={{ fontSize: '14px' }}>
                            {onlineUser.firstName} {onlineUser.lastName}
                          </div>
                          <small className="text-muted">{onlineUser.department}</small>
                        </div>
                      </div>
                    ) : null;
                  })}
                  {onlineUsers.size === 0 && (
                    <div className="text-center text-muted py-3">
                      No members online
                    </div>
                  )}
                </Card.Body>
              </Card>
              
              <Card className="mb-3">
                <Card.Header>Quick Actions</Card.Header>
                <Card.Body>
                  <div className="d-grid gap-2">
                    <Button variant="outline-success" size="lg">
                      📹 Start Video Meeting
                    </Button>
                    <Button variant="outline-primary" size="lg">
                      📞 Conference Call
                    </Button>
                    <Button variant="outline-info" size="lg">
                      💬 Group Chat
                    </Button>
                  </div>
                </Card.Body>
              </Card>
              
              <Card>
                <Card.Header>Communication Tips</Card.Header>
                <Card.Body>
                  <small className="text-muted">
                    <div className="mb-2">📹 <strong>Video Call:</strong> Face-to-face meetings</div>
                    <div className="mb-2">📞 <strong>Audio Call:</strong> Voice-only conversations</div>
                    <div className="mb-2">💬 <strong>Chat:</strong> Text messaging</div>
                    <div>🔒 All communications are secure and private</div>
                  </small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Call Modal */}
          <CallModal 
            show={callModal.show}
            onHide={endCall}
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