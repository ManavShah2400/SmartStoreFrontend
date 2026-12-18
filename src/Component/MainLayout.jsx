import React, { useState } from 'react';
import Sidebar from './Common/Sidebar/Sidebar';
import { Outlet } from 'react-router-dom';
import TopNavBar from './Common/NavBar/NavBar';
import './MainLayout.css';

const isSmallScreen = () => window.matchMedia('(max-width: 768px)').matches;

const MainLayout = () => {
  // Open by default on desktop, closed on phones.
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => !isSmallScreen());
  // On desktop the sidebar stays put after a click; on phones it closes like a drawer.
  const closeOnSmallScreen = () => { if (isSmallScreen()) setIsSidebarOpen(false); };
  return (
    <div className={`layout-container ${isSidebarOpen ? 'sidebar-open' : ''}`}>
      <TopNavBar toggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
      <Sidebar isOpen={isSidebarOpen} closeSidebar={closeOnSmallScreen} />
      <div className="sidebar-backdrop" onClick={() => setIsSidebarOpen(false)} />
      <main className={`main-content ${isSidebarOpen ? 'shifted' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
