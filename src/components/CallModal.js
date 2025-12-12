'use client';
import { useState, useEffect, useRef } from 'react';
import { Modal, Button, Form, InputGroup } from 'react-bootstrap';

export default function CallModal({ show, onHide, callType, targetUser, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isCallActive, setIsCallActive] = useState(false);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (show && callType === 'video') {
      startVideoCall();
    }
    return () => {
      stopCall();
    };
  }, [show, callType]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const startVideoCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: callType === 'video', 
        audio: true 
      });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setIsCallActive(true);
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Could not access camera/microphone');
    }
  };

  const stopCall = () => {
    if (localVideoRef.current?.srcObject) {
      const tracks = localVideoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsCallActive(false);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: Date.now(),
        text: newMessage,
        sender: currentUser.firstName,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages([...messages, message]);
      setNewMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          {callType === 'video' ? '📹' : callType === 'audio' ? '📞' : '💬'} 
          {' '}{callType === 'chat' ? 'Chat with' : 'Call with'} {targetUser?.firstName} {targetUser?.lastName}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ height: '500px' }}>
        {callType === 'video' && (
          <div className="row mb-3">
            <div className="col-6">
              <div className="bg-dark rounded" style={{ height: '200px', position: 'relative' }}>
                <video 
                  ref={localVideoRef} 
                  autoPlay 
                  muted 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <small className="position-absolute bottom-0 start-0 text-white bg-dark px-2">You</small>
              </div>
            </div>
            <div className="col-6">
              <div className="bg-secondary rounded" style={{ height: '200px', position: 'relative' }}>
                <video 
                  ref={remoteVideoRef} 
                  autoPlay 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <small className="position-absolute bottom-0 start-0 text-white bg-dark px-2">
                  {targetUser?.firstName}
                </small>
                {!isCallActive && (
                  <div className="position-absolute top-50 start-50 translate-middle text-white">
                    Connecting...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {callType === 'audio' && (
          <div className="text-center mb-3">
            <div className="bg-primary rounded-circle mx-auto mb-3" style={{ width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '40px' }}>📞</span>
            </div>
            <h5>Audio Call with {targetUser?.firstName} {targetUser?.lastName}</h5>
            <p className="text-muted">{isCallActive ? 'Call in progress...' : 'Connecting...'}</p>
          </div>
        )}

        {/* Chat Section */}
        <div className="border rounded p-3" style={{ height: callType === 'chat' ? '350px' : '200px' }}>
          <div className="overflow-auto" style={{ height: 'calc(100% - 50px)' }}>
            {messages.map((message) => (
              <div key={message.id} className={`mb-2 ${message.sender === currentUser.firstName ? 'text-end' : ''}`}>
                <div className={`d-inline-block p-2 rounded ${message.sender === currentUser.firstName ? 'bg-primary text-white' : 'bg-light'}`}>
                  <div>{message.text}</div>
                  <small className="opacity-75">{message.timestamp}</small>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <InputGroup className="mt-2">
            <Form.Control
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <Button variant="primary" onClick={sendMessage}>
              Send
            </Button>
          </InputGroup>
        </div>
      </Modal.Body>
      <Modal.Footer>
        {(callType === 'video' || callType === 'audio') && (
          <>
            <Button variant="danger" onClick={stopCall}>
              End Call
            </Button>
            <Button variant="secondary" onClick={() => setIsCallActive(!isCallActive)}>
              {isCallActive ? 'Mute' : 'Unmute'}
            </Button>
          </>
        )}
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
}