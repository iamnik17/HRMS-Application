'use client';

import React from 'react';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
// import Link from 'next/link';

const Header = ({ title, children }) => {
 const [isActive, setIsActive] = useState(false);
   const { user, logout } = useAuth();

  const handleClick = () => {
    setIsActive(prev => !prev);
  };

   const handleLogout = async () => {
    await logout();
    router.push('/login');
  };
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <button className="app-toggler" type="button" aria-label="app toggler">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className="app-header-start d-none d-md-flex">
          <form className="d-flex align-items-center h-100 w-lg-250px w-xxl-300px position-relative" action="#">
            <button type="button" className="btn btn-sm border-0 position-absolute start-0 ms-3 p-0">
              <i className="fi fi-rr-search"></i>
            </button>
            <input
              type="text"
              className="form-control rounded-5 ps-5"
              placeholder="Search anything's"
              data-bs-toggle="modal"
              data-bs-target="#searchResultsModal"
            />
          </form>

          <ul className="navbar-nav gap-4 flex-row d-none d-xxl-flex">
            <li className="nav-item">
              <Link className="nav-link" href="/analytics">Reports &amp; Analytics</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" href="/pages/faq">Help</Link>
            </li>
          </ul>
        </div>

        <div className="app-header-end">
          <div className="px-lg-3 px-2 ps-0 d-flex align-items-center">
            <div className="dropdown">
              <button
                className="btn btn-icon btn-action-gray rounded-circle waves-effect waves-light position-relative"
                id="ld-theme"
                type="button"
                data-bs-auto-close="outside"
                aria-expanded="false"
                data-bs-toggle="dropdown"
                aria-label="Theme (light)"
              >
                <i className="fi fi-rr-brightness scale-1x theme-icon-active"></i>
              </button>
              <ul className="dropdown-menu dropdown-menu-end">
                {['light', 'dark', 'auto'].map((theme) => (
                  <li key={theme}>
                    <button
                      type="button"
                      className={`dropdown-item d-flex gap-2 align-items-center ${theme === 'light' ? 'active' : ''}`}
                      data-bs-theme-value={theme}
                      aria-pressed={theme === 'light'}
                    >
                      <i className={`fi ${theme === 'light' ? 'fi-rr-brightness' : theme === 'dark' ? 'fi-rr-moon' : 'fi-br-circle-half-stroke'} scale-1x`} data-theme={theme}></i>
                      {theme.charAt(0).toUpperCase() + theme.slice(1)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="vr my-3"></div>

          <div className="d-flex align-items-center gap-sm-2 gap-0 px-lg-4 px-sm-2 px-1">
            <Link href="/email/inbox" className="btn btn-icon btn-action-gray rounded-circle waves-effect waves-light position-relative">
              <i className="fi fi-rr-envelope"></i>
              <span className="position-absolute top-0 end-0 p-1 mt-1 me-1 bg-danger border border-3 border-light rounded-circle">
                <span className="visually-hidden">New alerts</span>
              </span>
            </Link>

            <div className="dropdown text-end">
              <button
                type="button"
                className="btn btn-icon btn-action-gray rounded-circle waves-effect waves-light"
                data-bs-toggle="dropdown"
                data-bs-auto-close="outside"
                aria-expanded="true"
              >
                <i className="fi fi-rr-bell"></i>
              </button>
              {/* Dropdown content can be made into a separate component if desired */}
              {/* Keep in mind, dropdowns typically require JavaScript to toggle visibility */}
            </div>

            <Link href="/calendar" className="btn btn-icon btn-action-gray rounded-circle waves-effect waves-light">
              <i className="fi fi-rr-calendar"></i>
            </Link>
          </div>

          <div className="vr my-3"></div>

          <div className="dropdown text-end ms-sm-3 ms-2 ms-lg-4">
            <a
              href="#"
              className="d-flex align-items-center py-2"
              data-bs-toggle="dropdown"
              data-bs-auto-close="outside"
              aria-expanded="true"
            >
              <div className="text-end me-2 d-none d-lg-inline-block">
                <div className="fw-bold text-dark">Robert Brown</div>
                <small className="text-body d-block lh-sm">
                  <i  onClick={handleClick} className="fi fi-rr-angle-down text-3xs me-1"></i> Manager
                </small>
              </div>
              <div className="avatar avatar-sm rounded-circle avatar-status-success">
                <img src="/assets/images/avatar/avatar1.webp" alt="Profile" />
              </div>
            </a>

            <ul className={`dropdown-menu dropdown-menu-end w-225px mt-1 box ${isActive ? 'show' : ''}`}>
              <li className="d-flex align-items-center p-2">
                <div className="avatar avatar-sm rounded-circle">
                  <img src="/assets/images/avatar/avatar1.webp" alt="Avatar" />
                </div>
                <div className="ms-2">
                  <div className="fw-bold text-dark">Robert Brown</div>
                  <small className="text-body d-block lh-sm">robert@gmail.com</small>
                </div>
              </li>
              <li><div className="dropdown-divider my-1" /></li>
              <li><Link className="dropdown-item d-flex align-items-center gap-2" href="/profile"><i className="fi fi-rr-user scale-1x"></i> View Profile</Link></li>
              <li><Link className="dropdown-item d-flex align-items-center gap-2" href="/task-management"><i className="fi fi-rr-note scale-1x"></i> My Task</Link></li>
              <li><Link className="dropdown-item d-flex align-items-center gap-2" href="/pages/faq"><i className="fi fi-rs-interrogation scale-1x"></i> Help Center</Link></li>
              <li><Link className="dropdown-item d-flex align-items-center gap-2" href="/settings"><i className="fi fi-rr-settings scale-1x"></i> Account Settings</Link></li>
              <li><Link className="dropdown-item d-flex align-items-center gap-2" href="/pages/pricing"><i className="fi fi-rr-usd-circle scale-1x"></i> Upgrade Plan</Link></li>
              <li><div className="dropdown-divider my-1" /></li>
              <li><span className="dropdown-item d-flex align-items-center gap-2 text-danger" onClick={handleLogout}><i className="fi fi-sr-exit scale-1x"></i> Log Out</span></li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
