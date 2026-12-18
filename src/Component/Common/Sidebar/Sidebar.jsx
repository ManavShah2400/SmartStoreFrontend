import React from "react";
import { NavLink } from "react-router-dom";
import '../Sidebar/Sidebar.css'
import { Icons } from "../../Assest/icons";
import { isManager } from "../roles";
import { useModules } from "../modules";

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { Home, Customers, User, Store, Expense,
    Sale, Task, Schedule, Inventory, Upload, DailyReport, MonthlyReport, ScanInvoice, Lottery, Activity } = Icons;
  // Employees only see pages they can use; the API refuses the rest
  const manager = isManager();
  // Modules this store switched off in Store Settings are hidden
  const { has } = useModules();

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
        {manager && link("/activity", Activity, "Daily Activity")}

        {(manager && (has('inventory') || has('scanInvoice'))) || has('schedule') || has('tasks') || has('customers')
          ? <div className="nav-section">My Store</div> : null}
        {manager && has('inventory') && link("/MyStore/Inventory", Inventory, "Inventory")}
        {manager && has('scanInvoice') && link("/MyStore/ScanInvoice", ScanInvoice, "Scan Invoice")}
        {has('schedule') && link("/MyStore/Schedule", Schedule, "Staff Scheduling")}
        {has('tasks') && link("/MyStore/Task", Task, "Tasks & To-do")}
        {has('customers') && link("/customer", Customers, "Customers")}

        {(manager && (has('sales') || has('expenses') || has('purchases'))) || has('lottery')
          ? <div className="nav-section">Finance</div> : null}
        {manager && has('sales') && link("/Finance/sales", Sale, "Sales & Profit")}
        {manager && has('expenses') && link("/Finance/expenses", Expense, "Expenses")}
        {manager && has('purchases') && link("/uploadFile", Upload, "Check Price")}
        {has('lottery') && link("/lottery", Lottery, "Lottery")}

        {manager && has('posReports') && <>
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
