import React from 'react';
import Sidebar from './Common/Sidebar/Sidebar';
import { Outlet } from 'react-router-dom';
import TopNavBar from './Common/NavBar/NavBar';

const MainLayout = () => {
  return (
    <>
      <TopNavBar />
      <Sidebar />
      <div className="main-content" style={{ marginLeft: "250px", padding: "1rem" }}>
        <Outlet />
      </div>
    </>
  );
};

export default MainLayout;
