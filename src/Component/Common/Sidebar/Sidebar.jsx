import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import '../Sidebar/Sidebar.css'
import { Icons } from "../../Assest/icons";

const Sidebar = ({ isOpen, closeSidebar }) => {

  const [openMenus, setOpenMenus] = useState({});
  const { Home, Order, DownArrow, UpArrow, User, Store, Money, Report, AnalyticReport, Expense,
    Sale, Task, Schedule, Inventory, Upload } = Icons;
  const toggleMenu = (menu) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };
  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      {/* <button className="toggle-btn" onClick={handleToggle}>
        ☰
      </button> */}
      <nav>
        <NavLink to="/dashboard" onClick={closeSidebar} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Home className="icon" />Dashboard
        </NavLink>
        <div className="parent" onClick={() => toggleMenu('MyStore')}>
          <div className="parent-item">
            <Order className="icon" /> My Store
          </div>
          <span className="arrowIcon">
            {/* {openMenus.MyStore ? <UpArrow /> : <DownArrow />} */}
            <DownArrow />
          </span>
        </div>
        {/* {openMenus.MyStore && ( */}
        <div className="child-menu">
          <NavLink to="/MyStore/Inventory" onClick={closeSidebar} className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
            <Inventory className="icon" /> Inventory
          </NavLink>
          <NavLink to="/MyStore/Schedule" onClick={closeSidebar} className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
            <Schedule className="icon" /> Staff Scheduling
          </NavLink>
          <NavLink to="/MyStore/Task" onClick={closeSidebar} className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
            <Task className="icon" /> Tasks & To-do
          </NavLink>
          {/* Off until the PostgreSQL backend has customer endpoints
          <NavLink to="/customer" onClick={closeSidebar} className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
            <User className="icon" /> Customer
          </NavLink> */}
        </div>
        {/* )} */}
        <div className="parent" onClick={() => toggleMenu('Finance')}>
          <div className="parent-item">
            <Money className="icon" /> Finance
          </div>
          <span className="arrowIcon">
            {/* {openMenus.Finance ? <UpArrow /> : <DownArrow />} */}
            <DownArrow />
          </span>
        </div>
        {/* {openMenus.Finance && ( */}
        <div className="child-menu">
          <NavLink to="/Finance/sales" onClick={closeSidebar} className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
            <Sale className="icon" /> Sales & Profit
          </NavLink>
          <NavLink to="/Finance/expenses" onClick={closeSidebar} className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
            <Expense className="icon" /> Expenses
          </NavLink>
        </div>
        {/* )} */}
        {/* <div className="parent" onClick={() => toggleMenu('AnalyticsReports')}>
            <div className="parent-item" >
              <AnalyticReport className="icon" /> Analytics Reports
            </div>
            <span className="arrowIcon">
              {openMenus.AnalyticsReports ? <UpArrow /> : <DownArrow />}
            </span>
          </div>
          {openMenus.AnalyticsReports && (
            <div className="child-menu">
              <NavLink to="/AnalyticsReports/reports" className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
                <Report className="icon" />Reports
              </NavLink>
            </div>
          )} */}
        <NavLink to="/uploadFile" onClick={closeSidebar} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Upload className="icon" /> Check Price
        </NavLink>
        <NavLink to="/Sidebar/store-settings" onClick={closeSidebar} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Store className="icon" /> Store Settings
        </NavLink>
        <NavLink to="/UserProfile" onClick={closeSidebar} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <User className="icon" /> Account/Profile
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;
