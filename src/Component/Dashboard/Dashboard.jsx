import React, { useCallback, useEffect, useMemo, useState } from "react";
import './Dashboard.css';
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from 'lucide-react';

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer, Tooltip, Legend
} from "recharts";
import { handleError, baseUrl, dateFormat, toDateInput, toLocalDate } from "../Common/utils";
import LivePosCard from "../Reports/LivePosCard";
import { useModules } from '../Common/modules';

function Dashboard() {
    const [, setLoading] = useState(false);
    const [role, setRole] = useState('');
    const { modules } = useModules();
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    const [storeId, setStoreId] = useState('');
    const [lineData, setLineData] = useState([]);
    const [invoice, setInvoice] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [task, setTask] = useState([]);
    const navigate = useNavigate();
    const now = new Date();
    const monthYear = now.toLocaleString("en-US", { month: "long", year: "numeric" });

    // On component load, set storeId from localStorage
    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        setToken(localStorage.getItem('token'));
        setStoreId(savedStoreId);
    }, []);

    //Get next 5 days invluding today
    const upComingDays = useMemo(() => {
        const days = [];
        const today = new Date();

        for (let i = 0; i < 5; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            days.push(date);
        }
        return days
    }, []);

    const fetchUserDashboard = useCallback(async (storeId) => {
        if (!storeId) return null;
        // Only owners may read the full dashboard. Everyone else sees their tasks.
        const isOwner = localStorage.getItem('role') === 'Owner';
        const url = isOwner
            ? `${baseUrl}/dashboard/owner/${storeId}?month=${monthYear}`
            : `${baseUrl}/task/${storeId}/filter?status=Pending`;
        setLoading(true);
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { success } = result;
            if (success && !isOwner) {
                setTask(result.data);
            } else if (success) {
                setInventory(result.data.inventory);
                setInvoice(result.data.invoice);
                setSchedules(result.data.shift);
                setTask(result.data.task);
                setLineData(result.data.merge);
            } else {
                // 404 only means there are no tasks
                if (response.status !== 404) handleError(result.message);
                setInventory([]);
                setInvoice([]);
                setSchedules([]);
                setTask([]);
            }
        } catch (err) {
            handleError(err);
        } finally {
            setLoading(false);
        }
    }, [token, monthYear]);

    //Analyze staffing for upcoming days
    const staffingData = useMemo(() => {
        return upComingDays.map(date => {
            const dayShifts = schedules.filter(shift =>
                toLocalDate(shift.shift_date).toDateString() === date.toDateString());
            const totalStaff = dayShifts.length;
            const managers = dayShifts.filter(s => (s.role_in_store || s.role) === 'Manager').length;
            return {
                date,
                totalStaff,
                managers,
                isToday: date.toDateString() === new Date().toDateString(),
                dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
                dayNum: date.getDate()
            };
        })
    }, [schedules, upComingDays]);

    //Filter tasks based of user role
    const filteredTask = useMemo(() => {
        if (role === 'Owner') {
            //Owner can see all Task
            return task;
        } else if (role === 'Manager') {
            //Manager can see tasks assiegned by him and assigned to him.
            return task.filter(task => String(task.assignedTo) === userId || String(task.assignedBy) === userId);
        } else {
            //Employee can only see tasks assigned to them
            return task.filter(task => String(task.assignedTo) === userId);
        }
    }, [task, role, userId]);

    //Calculate task metrics
    const taskMetrics = useMemo(() => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const overdue = filteredTask.filter(task => toLocalDate(task.dueDate) < today);
        const dueToday = filteredTask.filter(task => toLocalDate(task.dueDate).getTime() === today.getTime());
        const highPriority = filteredTask.filter(task => task.priority?.toLowerCase() === 'high');

        // Count my tasks vs assigned tasks (for managers/owners)
        const myTasks = filteredTask.filter(task => String(task.assignedTo) === userId);
        const assignedByMe = filteredTask.filter(task =>
            String(task.assignedBy) === userId && String(task.assignedTo) !== userId
        );

        return {
            total: filteredTask.length,
            overdue: overdue.length,
            dueToday: dueToday.length,
            highPriority: highPriority.length,
            myTasks: myTasks.length,
            assignedByMe: assignedByMe.length
        };
    }, [filteredTask, userId]);

    // Format due date
    const formatDueDate = (dateString) => {
        const date = toLocalDate(dateString);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        const diffTime = date.getTime() - today.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, color: 'text-red-600' };
        if (diffDays === 0) return { text: 'Due today', color: 'text-orange-600' };
        if (diffDays === 1) return { text: 'Due tomorrow', color: 'text-yellow-600' };
        if (diffDays <= 7) return { text: `${diffDays} days left`, color: 'text-blue-600' };
        return { text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), color: 'text-gray-600' };
    };

    // Check if task is assigned to current user
    const isMyTask = useCallback((task) => {
        return String(task.assignedTo) === userId;
    }, [userId]);

    // Sort tasks: my tasks first (for managers), then by priority and due date
    const sortedTasks = useMemo(() => {
        return [...filteredTask].sort((a, b) => {
            // If manager/owner, show my tasks first
            if (role !== 'Associate') {
                const aIsMine = isMyTask(a) ? 1 : 0;
                const bIsMine = isMyTask(b) ? 1 : 0;
                if (aIsMine !== bIsMine) return bIsMine - aIsMine;
            }

            // Priority order: high > medium > low
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            const rank = (task) => priorityOrder[task.priority?.toLowerCase()] || 0;
            const priorityDiff = rank(b) - rank(a);
            if (priorityDiff !== 0) return priorityDiff;

            // Then by due date
            return toDateInput(a.dueDate).localeCompare(toDateInput(b.dueDate));
        }).slice(0, 4); // Show only top 4 tasks
    }, [filteredTask, isMyTask, role]);

    // Get role badge text
    const getRoleBadgeText = () => {
        if (role === 'Owner') return 'All Tasks';
        if (role === 'Manager') return 'Team Tasks';
        return 'My Tasks';
    };
    // Whenever storeId updates, fetch inventory
    useEffect(() => {
        if (storeId && token) fetchUserDashboard(storeId);
    }, [storeId, token, fetchUserDashboard]);

    useEffect(() => {
        setRole(localStorage.getItem('role'));
        setUserId(localStorage.getItem('UserId'));
    }, []);
    const isOwner = role === "Owner";
    const has = (key) => modules.includes(key);
    const thisMonth = lineData.length ? lineData[lineData.length - 1] : null;
    const money = (n) => `$${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    const greeting = (() => {
        const h = new Date().getHours();
        return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    })();
    const dueClass = (color) => ({
        'text-red-600': 'due-overdue',
        'text-orange-600': 'due-today',
        'text-yellow-600': 'due-soon',
        'text-blue-600': 'due-week',
    }[color] || 'due-later');
    const dayClass = (day) => day.totalStaff === 0 ? 'day-empty'
        : day.managers === 0 ? 'day-nomanager'
            : day.isToday ? 'day-today' : 'day-ok';

    return (
        <div className="dashboard">
            <div className="page-header">
                <div>
                    <h1>{greeting}</h1>
                    <p className="page-subtitle">Here's what's happening at your store in {monthYear}.</p>
                </div>
            </div>

            {isOwner ? (
                <div className="kpi-row">
                    {has('sales') || has('posReports') ? <button type="button" className="kpi-card" onClick={() => navigate(has('sales') ? '/Finance/sales' : '/Reports/monthly')}>
                        <span className="kpi-label">Sales this month</span>
                        <span className="kpi-value">{money(thisMonth?.sales)}</span>
                        <span className="kpi-hint">
                            {thisMonth?.source === 'pos' ? 'From your POS' : 'Entered by hand'}{has('purchases') ? ` · Purchases ${money(thisMonth?.purchases)}` : ''}
                        </span>
                    </button> : null}
                    <button type="button" className="kpi-card kpi-accent" onClick={() => navigate('/activity')}>
                        <span className="kpi-label">Today's activity</span>
                        <span className="kpi-value kpi-value-sm">Open log</span>
                        <span className="kpi-hint">Everything that happened today</span>
                    </button>
                    {has('inventory') ? <button type="button" className="kpi-card" onClick={() => navigate('/MyStore/Inventory?filter=low-stock')}>
                        <span className="kpi-label">Low stock items</span>
                        <span className={`kpi-value ${inventory.length ? 'tone-warning' : ''}`}>{inventory.length}</span>
                        <span className="kpi-hint">At or below threshold</span>
                    </button> : null}
                    {has('purchases') ? <button type="button" className="kpi-card" onClick={() => navigate('/Finance/expenses')}>
                        <span className="kpi-label">Pending purchases</span>
                        <span className="kpi-value">{invoice.length}</span>
                        <span className="kpi-hint">Invoices not settled</span>
                    </button> : null}
                    {has('tasks') ? <button type="button" className="kpi-card" onClick={() => navigate('/MyStore/Task')}>
                        <span className="kpi-label">Open tasks</span>
                        <span className="kpi-value">{taskMetrics.total}</span>
                        <span className={`kpi-hint ${taskMetrics.overdue ? 'tone-danger' : ''}`}>{taskMetrics.overdue} overdue</span>
                    </button> : null}
                </div>
            ) : null}

            <div className="dash-grid">
                {isOwner && storeId && has('posReports') ? <LivePosCard storeId={storeId} /> : null}

                {isOwner && (has('sales') || has('posReports') || has('purchases')) ? (
                    <section className="card card-wide">
                        <div className="card-header">
                            <div>
                                <h3>{has('purchases') ? 'Sales vs purchases' : 'Sales'}</h3>
                                <p className="card-subtitle">Last months, in dollars</p>
                            </div>
                            <button className="btn" onClick={() => navigate('/Finance/sales')}>View report</button>
                        </div>
                        <div className="chart-wrap">
                            <ResponsiveContainer width="100%" height={260}>
                                <LineChart data={lineData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                                    <CartesianGrid stroke="#eef0f3" vertical={false} />
                                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e6e8ec', boxShadow: '0 12px 32px -8px rgba(16,24,40,.18)' }} />
                                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                                    <Line type="monotone" dataKey="sales" name="Sales" stroke="#0e9f78" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                                    {has('purchases') && <Line type="monotone" dataKey="purchases" name="Purchases" stroke="#6366f1" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />}
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </section>
                ) : null}

                {has('tasks') ? <section className="card">
                    <div className="card-header">
                        <h3>{getRoleBadgeText()}</h3>
                        <span className={`pill ${taskMetrics.overdue > 0 ? 'pill-danger' : taskMetrics.dueToday > 0 ? 'pill-warning' : 'pill-info'}`}>
                            {taskMetrics.overdue > 0 && <AlertTriangle size={12} />}
                            {taskMetrics.total} tasks
                        </span>
                    </div>

                    <div className="task-center">
                        {role === 'Employee' ? (
                            <>
                                <div className="task-counter tone-danger"><p className="task-type">{taskMetrics.overdue}</p><p className="task-topic">Overdue</p></div>
                                <div className="task-counter tone-warning"><p className="task-type">{taskMetrics.dueToday}</p><p className="task-topic">Due Today</p></div>
                                <div className="task-counter tone-info"><p className="task-type">{taskMetrics.highPriority}</p><p className="task-topic">High Priority</p></div>
                            </>
                        ) : (
                            <>
                                <div className="task-counter tone-info"><p className="task-type">{taskMetrics.myTasks}</p><p className="task-topic">My Tasks</p></div>
                                <div className="task-counter tone-violet"><p className="task-type">{taskMetrics.assignedByMe}</p><p className="task-topic">Assigned</p></div>
                                <div className="task-counter tone-warning"><p className="task-type">{taskMetrics.dueToday}</p><p className="task-topic">Due Today</p></div>
                                <div className="task-counter tone-danger"><p className="task-type">{taskMetrics.overdue}</p><p className="task-topic">Overdue</p></div>
                            </>
                        )}
                    </div>

                    <div className="task-list">
                        {sortedTasks.map(task => {
                            const dueInfo = formatDueDate(task.dueDate);
                            const taskIsAssignedToMe = isMyTask(task);
                            const priority = task.priority?.toLowerCase();
                            return (
                                <div key={task.id} className={`task-row ${taskIsAssignedToMe ? 'mine' : ''}`}>
                                    <span className={`priority-bar priority-${priority || 'low'}`} />
                                    <div className="task-body">
                                        <div className="task-title-row">
                                            <p className="task-title">{task.title}</p>
                                            {taskIsAssignedToMe && <span className="me-badge">Me</span>}
                                        </div>
                                        <div className="task-meta">
                                            <span>{taskIsAssignedToMe ? 'Me' : (task.assigned_to_name || 'Unknown').split(' ')[0]}</span>
                                            <span className="dot">•</span>
                                            <span className={dueClass(dueInfo.color)}>{dueInfo.text}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {filteredTask.length === 0 && (
                            <div className="empty-state">No pending tasks</div>
                        )}
                    </div>

                    {filteredTask.length > 4 && (
                        <div className="card-footer">
                            <button className="link-btn" onClick={() => navigate('/MyStore/Task')}>
                                View all {filteredTask.length} tasks →
                            </button>
                        </div>
                    )}
                </section> : null}

                {isOwner && has('schedule') ? (
                    <section className="card">
                        <div className="card-header">
                            <h3>Week ahead</h3>
                            <span className="legend"><span className="manager-indi" /> Manager on shift</span>
                        </div>
                        <div className="days">
                            {staffingData.map((day, index) => (
                                <div key={index} className={`day ${day.isToday ? 'is-today' : ''}`}>
                                    <div className="week-day">{day.dayName}</div>
                                    <div className="month-days">{day.dayNum}</div>
                                    <div className={`staff-count ${dayClass(day)}`}>{day.totalStaff}</div>
                                    <div className={`manager-indi ${day.managers > 0 ? '' : 'hidden'}`} />
                                </div>
                            ))}
                        </div>
                        <p className="card-subtitle">Number of staff scheduled each day.</p>
                    </section>
                ) : null}

                {isOwner && has('inventory') ? (
                    <section className="card">
                        <div className="card-header">
                            <h3>Low stock items</h3>
                            {inventory.length > 5 ?
                                <button className="btn" onClick={() => navigate('/MyStore/Inventory?filter=low-stock')}>View all</button>
                                : null}
                        </div>
                        {inventory.length === 0 ? (
                            <div className="empty-state success">All items in stock 🎉</div>
                        ) : (
                            <table className="inventory-table compact">
                                <thead>
                                    <tr><th>No.</th><th>Item Name</th><th>Stock</th></tr>
                                </thead>
                                <tbody>
                                    {inventory.slice(0, 5).map((item, index) => (
                                        <tr key={item.id}>
                                            <td>{index + 1}</td>
                                            <td>{item.store_item_name}</td>
                                            <td><span className="status low-stock">{item.quantity}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </section>
                ) : null}

                {isOwner && has('purchases') ? (
                    <section className="card">
                        <div className="card-header">
                            <h3>Pending purchases</h3>
                            {invoice.length > 0 ?
                                <button className="btn" onClick={() => navigate('/Finance/expenses')}>View all</button>
                                : null}
                        </div>
                        {invoice.length === 0 ? (
                            <div className="empty-state success">All purchases are settled 🎉</div>
                        ) : (
                            <table className="inventory-table compact">
                                <thead>
                                    <tr><th>Invoice</th><th>Date</th><th>Vendor</th><th>Total</th><th></th></tr>
                                </thead>
                                <tbody>
                                    {invoice.slice(0, 5).map((item) => (
                                        <tr key={item.id}>
                                            <td>{item.invoice_number}</td>
                                            <td>{dateFormat(item.invoice_date)}</td>
                                            <td>{item.company_name}</td>
                                            <td>{money(item.total_amount)}</td>
                                            <td><button className="btn edit" onClick={() => navigate('/Finance/expenses')}>Change status</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </section>
                ) : null}
            </div>
        </div>
    );
}

export default Dashboard;
