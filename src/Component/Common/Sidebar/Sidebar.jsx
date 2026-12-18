import React from "react";
import { NavLink } from "react-router-dom";
import '../Sidebar/Sidebar.css'
import { Icons } from "../../Assest/icons";
import { isManager } from "../roles";

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { Home, Customers, User, Store, Expense,
    Sale, Task, Schedule, Inventory, Upload, DailyReport, MonthlyReport, ScanInvoice, Lottery } = Icons;
  // Employees only see pages they can use; the API refuses the rest
  const manager = isManager();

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
        {manager && link("/MyStore/Inventory", Inventory, "Inventory")}
        {manager && link("/MyStore/ScanInvoice", ScanInvoice, "Scan Invoice")}
        {link("/MyStore/Schedule", Schedule, "Staff Scheduling")}
        {link("/MyStore/Task", Task, "Tasks & To-do")}
        {link("/customer", Customers, "Customers")}

        <div className="nav-section">Finance</div>
        {manager && link("/Finance/sales", Sale, "Sales & Profit")}
        {manager && link("/Finance/expenses", Expense, "Expenses")}
        {manager && link("/uploadFile", Upload, "Check Price")}
        {link("/lottery", Lottery, "Lottery")}

        {manager && <>
          <div className="nav-section">POS Reports</div>
          {link("/Reports/daily", DailyReport, "Daily Sales")}
          {link("/Reports/monthly", MonthlyReport, "Monthly Sales")}
        </>}

        <div className="nav-section">Settings</div>
        {manager && link("/Sidebar/store-settings", Store, "Store Settings")}
        {link("/UserProfile", User, "Account / Profile")}
      </nav>
    </aside>
  );
}

export default Sidebar;
