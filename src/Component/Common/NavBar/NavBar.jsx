import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../../Assest/icons';
import './NavBar.css';
import { useNavigate } from "react-router-dom";

function TopNavBar({ toggleSidebar }) {
  const navigation = useNavigate();
  const [open, setOpen] = useState(false);
  const [showLogout, setLogout] = useState(false);
  const { UserNav, Bell } = Icons;
  const storeName = localStorage.getItem("storeName");
  const dropdownRef = useRef(null);
  const avatarRef = useRef(null);
  // eslint-disable-next-line no-unused-vars -- used by an unfinished feature
  const [isOpen, setIsOpen] = useState(true);

  const confirmLogout = () => setLogout(true);
  const confirmCancel = () => setLogout(false);

  const toggleDropdown = () => setOpen(!open);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        avatarRef.current &&
        !avatarRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="top-navbar">
      {/* <div> */}
        {/* <button className="toggle-btn" onClick={toggleSidebar}>
          ☰
        </button> */}
        <div className="logo" onClick={toggleSidebar}>🛒 {storeName ? storeName : "Store Name"}</div>
      {/* </div> */}
      <div className="nav-icons">
        <div className='search'>
          {/* <Search className='search-icon' /> */}
          <input type='text' placeholder='search' className='search-text' />
        </div>
        <Bell className="icon" />
        <button className='login_avatar' type='button' onClick={toggleDropdown} ref={avatarRef}>
          <UserNav className="NavIcon" />
        </button>
      </div>
      {open && (
        <div className="dropdown" ref={dropdownRef}>
          <button className="dropdown-item">User Profile</button>
          <button className="dropdown-item" onClick={() => navigation('/Sidebar/store-settings')}> Store Settings</button>
          <button className="dropdown-item logout" type='button' onClick={confirmLogout}>Logout</button>
        </div>
      )}
      {showLogout && (
        <div className="modal-overlay">
          <div className="modal">
            <h3 style={{ color: 'black', margin: '0' }}>Confirm Logout</h3>
            <p style={{ color: 'black', margin: '0' }}>Are you sure you want to log out?</p>
            <div className="modal-actions">
              <button onClick={confirmCancel} className="btn edit">Cancel</button>
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.clear();
                  navigation("/login");
                }}
                className="btn delete"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TopNavBar;
