import React from "react";
import { NavLink } from "react-router-dom";
import '../Sidebar/Sidebar.css'
import { Icons } from "../../Assest/icons";

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { Home, Customers, User, Store, Expense,
    Sale, Task, Schedule, Inventory, Upload, DailyReport, MonthlyReport, ScanInvoice, Lottery } = Icons;
  const canSeeReports = ['Owner', 'Manager'].includes(localStorage.getItem('role'));

  const link = (to, Icon, label) => (
    <NavLink to={to} onClick={closeSidebar} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
      <Icon className="icon" /> <span>{label}</span>
    </NavLink>
  );

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-brand">
        <div className="brand-mark">S</div>
        <span className="brand-name">SmartStore</span>
      </div>
      <nav className="sidebar-nav">
        {link("/dashboard", Home, "Dashboard")}

        <div className="nav-section">My Store</div>
        {link("/MyStore/Inventory", Inventory, "Inventory")}
        {canSeeReports && link("/MyStore/ScanInvoice", ScanInvoice, "Scan Invoice")}
        {link("/MyStore/Schedule", Schedule, "Staff Scheduling")}
        {link("/MyStore/Task", Task, "Tasks & To-do")}
        {link("/customer", Customers, "Customers")}

        <div className="nav-section">Finance</div>
        {link("/Finance/sales", Sale, "Sales & Profit")}
        {link("/Finance/expenses", Expense, "Expenses")}
        {link("/uploadFile", Upload, "Check Price")}
        {link("/lottery", Lottery, "Lottery")}

        {canSeeReports && <>
          <div className="nav-section">POS Reports</div>
          {link("/Reports/daily", DailyReport, "Daily Sales")}
          {link("/Reports/monthly", MonthlyReport, "Monthly Sales")}
        </>}

        <div className="nav-section">Settings</div>
        {link("/Sidebar/store-settings", Store, "Store Settings")}
        {link("/UserProfile", User, "Account / Profile")}
      </nav>
    </aside>
  );
}

export default Sidebar;
