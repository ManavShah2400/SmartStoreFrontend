import React from 'react';
import { Icons } from '../../Assest/icons';
import './NavBar.css'

const TopNavBar = () => {
  const {UserNav, Search, Bell} = Icons;
  return (
    <header className="top-navbar">
      <div className="logo">🛒 Store Name</div>
      <div className="nav-icons">
      <div className='search'>
        <Search className='search-icon' />
        <input type='text' placeholder='search' className='search-text'/>
      </div>
        <Bell className="icon" />
        <UserNav className="icon" />
      </div>
    </header>
  );
};

export default TopNavBar;
