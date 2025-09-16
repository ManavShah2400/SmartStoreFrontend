import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import '../Sidebar/Sidebar.css'
import { Icons } from "../../Assest/icons";
const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState({});
  const { Home, Order, DownArrow, UpArrow, User, Store, Money, Report, AnalyticReport, Expense,
    Sale, Task, Schedule, Inventory, Upload } = Icons;
  const handleToggle = () => setIsOpen(!isOpen);
  const toggleMenu = (menu) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };
  return (
    <>
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <button className="toggle-btn" onClick={handleToggle}>
          ☰
        </button>
        <nav>
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Home className="icon" />Dashboard</NavLink>
          <div className="parent" onClick={() => toggleMenu('MyStore')}>
            <div className="parent-item">
              <Order className="icon" /> My Store
            </div>
            <span className="arrowIcon">
              {openMenus.MyStore ? <UpArrow /> : <DownArrow />}
            </span>
          </div>
          {openMenus.MyStore && (
            <div className="child-menu">
              <NavLink to="/MyStore/Inventory" className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
                <Inventory className="icon" /> Inventory
              </NavLink>
              <NavLink to="/MyStore/Schedule" className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
                <Schedule className="icon" /> Staff Scheduling
              </NavLink>
              <NavLink to="/MyStore/Task" className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
                <Task className="icon" /> Tasks & To-do
              </NavLink>
            </div>
          )}
          <div className="parent" onClick={() => toggleMenu('Finance')}>
            <div className="parent-item">
              <Money className="icon" /> Finance
            </div>
            <span className="arrowIcon">
              {openMenus.Finance ? <UpArrow /> : <DownArrow />}
            </span>
          </div>
          {openMenus.Finance && (
            <div className="child-menu">
              <NavLink to="/Finance/sales" className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
                <Sale className="icon" /> Sales & Profit
              </NavLink>
              <NavLink to="/Finance/expenses" className={({ isActive }) => `nav-child ${isActive ? 'active' : ''}`}>
                <Expense className="icon" /> Expenses
              </NavLink>
            </div>
          )}
          <div className="parent" onClick={() => toggleMenu('AnalyticsReports')}>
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
          )}
          <NavLink to="/uploadFile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Upload className="icon" /> Upload Invoice
          </NavLink>
          <NavLink to="/Sidebar/store-settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Store className="icon" /> Store Settings
          </NavLink>
          <NavLink to="/UserProfile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <User className="icon" /> Account/Profile
          </NavLink>
          <NavLink to="/customer" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <User className="icon" /> Customer
          </NavLink>
        </nav>
      </div>

    </>
  );
}

export default Sidebar;
