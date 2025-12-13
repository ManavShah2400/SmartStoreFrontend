import React, { useState } from 'react';
import Sidebar from './Common/Sidebar/Sidebar';
import { Outlet } from 'react-router-dom';
import TopNavBar from './Common/NavBar/NavBar';
import './MainLayout.css';

const MainLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  return (
    <div className="layout-container">
      <TopNavBar toggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
      <Sidebar isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />
      <div className={`main-content ${isSidebarOpen ? 'shifted' : ''}`}>
        <Outlet />
      </div>
    </div>
  );
};

export default MainLayout;
