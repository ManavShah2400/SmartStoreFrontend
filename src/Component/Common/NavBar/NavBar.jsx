import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../../Assest/icons';
import { Menu, Store } from 'lucide-react';
import './NavBar.css';
import { useNavigate } from "react-router-dom";
import { isManager } from '../roles';
import { hasModule } from '../modules';

function TopNavBar({ toggleSidebar }) {
  const navigation = useNavigate();
  const [open, setOpen] = useState(false);
  const [showLogout, setLogout] = useState(false);
  const [query, setQuery] = useState('');
  const { UserNav, Search } = Icons;
  const storeName = localStorage.getItem("storeName");
  const dropdownRef = useRef(null);
  const avatarRef = useRef(null);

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
      <div className="topbar-left">
        <button type="button" className="icon-btn" aria-label="Toggle menu" onClick={toggleSidebar}>
          <Menu size={20} />
        </button>
        <div className="store-chip">
          <Store size={16} />
          <span>{storeName ? storeName : "Store Name"}</span>
        </div>
      </div>
      <div className="nav-icons">
        {/* Searches the store's inventory (the only data employees can't see, so managers only) */}
        {isManager() && hasModule('inventory') && <form className='search' role='search' onSubmit={(e) => {
          e.preventDefault();
          const q = query.trim();
          if (q) navigation(`/MyStore/Inventory?q=${encodeURIComponent(q)}`);
        }}>
          <Search className='search-icon' />
          <input type='search' placeholder='Search inventory…' className='search-text' aria-label='Search inventory'
            value={query} onChange={(e) => setQuery(e.target.value)} />
        </form>}
        <button className='login_avatar' type='button' onClick={toggleDropdown} ref={avatarRef} aria-label="Account menu">
          <UserNav className="NavIcon" />
        </button>
      </div>
      {open && (
        <div className="dropdown" ref={dropdownRef}>
          <button className="dropdown-item" onClick={() => { setOpen(false); navigation('/userProfile'); }}>User Profile</button>
          {isManager() && <button className="dropdown-item" onClick={() => { setOpen(false); navigation('/Sidebar/store-settings'); }}>Store Settings</button>}
          <button className="dropdown-item logout" type='button' onClick={confirmLogout}>Logout</button>
        </div>
      )}
      {showLogout && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirm Logout</h3>
            <p className="modal-text">Are you sure you want to log out?</p>
            <div className="modal-actions">
              <button onClick={confirmCancel} className="btn">Cancel</button>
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
