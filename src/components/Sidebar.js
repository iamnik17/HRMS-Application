'use client';
import { useState, useEffect } from 'react';
import { Badge, Dropdown } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { notificationAPI, menuAPI } from '@/lib/api';
import BottomNav from './BottomNav';
import Link from 'next/link';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuItems, setMenuItems] = useState([]);


  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchMenuItems();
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

  const fetchMenuItems = async () => {
    try {
      const response = await menuAPI.getMenuItems();
      setMenuItems(response.data.data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (!user) return null;

  // const menuItems = [
  //   { href: '/dashboard', label: 'Dashboard', icon: '' },
  //   { href: '/projects', label: 'Projects', icon: '' },
  //   { href: '/tasks', label: 'Tasks', icon: '' },
  //   { href: '/timesheet', label: 'Timesheet', icon: '' },
  //   { href: '/leave', label: 'Leave', icon: '' },
  //   { href: '/meetings', label: 'Meetings', icon: '' },
  // ];

  if (['admin', 'super_admin', 'hr'].includes(user.role)) {
    menuItems.push({ href: '/users', label: 'Users', icon: '' });
  }

  return (
    
    <>
    <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@flaticon/flaticon-uicons/css/all/all.css"
        />
      </head>
      {/* Sidebar - Desktop only */}
      <div 
        className="app-menubar"
       
      > 
      <div class="app-navbar-brand">
        <a class="navbar-brand-logo" href="index.html">
          <img src="https://gxon.layoutdrop.com/demo/assets/images/logo.svg" alt="GXON Admin Dashboard Logo"/>
        </a>
        <a class="navbar-brand-mini visible-light" href="index.html">
          <img src="https://gxon.layoutdrop.com/demo/assets/images/logo-text.svg" alt="GXON Admin Dashboard Logo"/>
        </a>
        <a class="navbar-brand-mini visible-dark" href="index.html">
          <img src="https://gxon.layoutdrop.com/demo/assets/images/logo-text-white.svg" alt="GXON Admin Dashboard Logo"/>
        </a>
      </div> 
      <nav className='app-navbar simplebar-scrollable-y' data-simplebar="init" >
         <div className='simplebar-wrapper' style={{margin : '15px'}}>
            <div class="simplebar-height-auto-observer-wrapper">
              <div class="simplebar-height-auto-observer"></div>
               
              </div>
              <div className="simplebar-mask">
      <div className="simplebar-offset" style={{ bottom: '0px', right: '0px'}}>
        <div
          className="simplebar-content-wrapper"
          tabIndex="0"
          role="region"
          aria-label="scrollable content"
          style={{ height: '100%', overflow: 'hidden scroll' }}
        >
          <div className="simplebar-content" style={{ padding: '15px' }}>
            <ul className="menubar">
              <li className="menu-item menu-arrow">
                <a className="menu-link" href="#">
                  <i className="fi fi-rr-apps"></i>
                  <span className="menu-label">Dashboard</span>
                </a>
                <ul className="menu-inner">
                  <li className="menu-item">
                    <Link className="menu-link" href="/dashboard">
                      <span className="menu-label">Dashboard</span>
                    </Link>
                  </li>
                  <li className="menu-item">
                    <Link className="menu-link" href="/ecommerce">
                      <span className="menu-label">E-Commerce</span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="menu-heading">
                <span className="menu-label">Apps & Pages</span>
              </li>

              <li className="menu-item">
                <Link className="menu-link" href="/chat">
                  <i className="fi fi-rr-comment"></i>
                  <span className="menu-label">Chat</span>
                </Link>
              </li>

              <li className="menu-item">
                <Link className="menu-link" href="/calendar">
                  <i className="fi fi-rr-calendar"></i>
                  <span className="menu-label">Calendar</span>
                </Link>
              </li>

              {/* Add more menu items here in the same format */}
             {menuItems
  .filter((item) => !!item.href)
  .map((item) => (
    <li className="menu-item" key={item.href}>
      <Link className="menu-link" href={item.href}>
        {item.icon && <i className={item.icon}></i>}
        <span className="menu-label">{item.label}</span>
      </Link>
    </li>
))}
            </ul>
          </div>
        </div>
      </div>
    </div>
              
         </div>
      </nav>
        <div className="p-3">
          <h4 className="text-center mb-4">Kiya Login</h4>
          
          {/* Menu Items */}
          <nav>
            {menuItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="d-block text-white text-decoration-none p-2 mb-1 rounded"
                style={{ transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                <span className="me-2">{item.icon}</span>
                {item.label}
              </a>
            ))}
          </nav>

          {/* Notifications */}
          <div className="mt-4">
            <Dropdown>
              <Dropdown.Toggle variant="outline-light" size="sm" className="w-100">
                🔔 Notifications {unreadCount > 0 && <Badge bg="danger">{unreadCount}</Badge>}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <Dropdown.Item key={notif._id} className={!notif.isRead ? 'fw-bold' : ''}>
                      <small className="text-muted">{notif.type}</small><br />
                      {notif.title}
                    </Dropdown.Item>
                  ))
                ) : (
                  <Dropdown.Item>No notifications</Dropdown.Item>
                )}
                <Dropdown.Divider />
                <Dropdown.Item href="/notifications">View All</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>

          {/* User Menu */}
          <div className="mt-3">
            <Dropdown>
              <Dropdown.Toggle variant="outline-light" size="sm" className="w-100">
                👤 {user.firstName} {user.lastName}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item href="/profile">Profile</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout}>Logout</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </div>
      
      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </>
  );
}