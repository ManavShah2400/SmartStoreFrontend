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
import { handleError, handleSuccess, baseUrl, dateFormat } from "../Common/utils";

function Dashboard() {
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState('');
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    const [storeId, setStoreId] = useState('');
    const [lineData, setLineData] = useState([]);
    const [invoice, setInvoice] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [task, setTask] = useState([]);
    const navigate = useNavigate();
    const baseStyle = {
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.5rem",
        borderRadius: "0.25rem",
        transition: "background-color 150ms ease, color 150ms ease",
    };
    const now = new Date();
    const monthYear = now.toLocaleString("default", { month: "long", year: "numeric" });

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
        setLoading(true);
        if (!storeId) return null;
        // console.log(monthYear);
        try {
            const response = await fetch(`${baseUrl}/dashboard/owner/${storeId}?month=${monthYear}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { success } = result;
            if (success) {
                setInventory(result.data.inventory);
                setInvoice(result.data.invoice);
                setSchedules(result.data.shift);
                setTask(result.data.task);
                setLineData(result.data.merge);
            } else {
                console.error("Error fetching inventory:", result.message);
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
            const dateString = date.toISOString().split('T')[0];
            const dayShifts = schedules.filter(shift => {
                const shiftDate = new Date(shift.shiftDate).toISOString().split('T')[0];
                return shiftDate === dateString;
            });
            const totalStaff = dayShifts.length;
            const managers = dayShifts.filter(s => s.staffId.role === 'Manager').length;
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
            return task.filter(task => task.assignedTo._id === userId || task.assignedBy._id === userId);
        } else {
            //Employee can only see tasks assigned to them
            return task.filter(task => task.assignedTo._id === userId);
        }
    }, [task, role, userId]);

    //Calculate task metrics
    const taskMetrics = useMemo(() => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const overdue = filteredTask.filter(task => new Date(task.dueDate) < today);
        const dueToday = filteredTask.filter(task => {
            const taskDate = new Date(task.dueDate);
            const taskDay = new Date(taskDate.getFullYear(), taskDate.getMonth(), taskDate.getDate());
            return taskDay.getTime() === today.getTime();
        });
        const highPriority = filteredTask.filter(task => task.priority === 'high');

        // Count my tasks vs assigned tasks (for managers/owners)
        const myTasks = filteredTask.filter(task => task.assignedTo._id === userId);
        const assignedByMe = filteredTask.filter(task =>
            task.assignedBy._id === userId && task.assignedTo._id !== userId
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
        const date = new Date(dateString);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const taskDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        const diffTime = taskDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, color: 'text-red-600' };
        if (diffDays === 0) return { text: 'Due today', color: 'text-orange-600' };
        if (diffDays === 1) return { text: 'Due tomorrow', color: 'text-yellow-600' };
        if (diffDays <= 7) return { text: `${diffDays} days left`, color: 'text-blue-600' };
        return { text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), color: 'text-gray-600' };
    };

    // Check if task is assigned to current user
    const isMyTask = useCallback((task) => {
        return task.assignedTo._id === userId;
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
            const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
            if (priorityDiff !== 0) return priorityDiff;

            // Then by due date
            return new Date(a.dueDate) - new Date(b.dueDate);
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
    return (
        <>
            <div className="cards">
                {role === "Owner" || role === "Manager" ?
                    <div className="responsive" onClick={() => navigate('/Finance/sales')}>
                        <ResponsiveContainer>
                            <LineChart data={lineData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="sales" stroke="#0088FE" strokeWidth={2} />
                                <Line type="monotone" dataKey="purchases" stroke="#FF8042" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div> : null}
                <div className="responsive">
                    <div className="low-stock-header">
                        <h3>Low Stock Items</h3>
                        {inventory.length > 5 ?
                            <button className="view btn"
                                onClick={() => navigate('/MyStore/Inventory?filter=low-stock')}>
                                View All
                            </button> :
                            <span></span>}
                    </div>
                    {inventory.length === 0 ? (
                        <p className="text-green-600 text-sm">All items in stock 🎉</p>
                    ) : (
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    <th>No.</th>
                                    <th>Item Name</th>
                                    <th>Stock</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inventory.slice(0, 5).map((item, index) => (
                                    <tr key={item._id} >
                                        <td>{index + 1}</td>
                                        <td>{item.itemName}</td>
                                        <td>{item.stock}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
                {role === "Owner" || role === "Manager" ? <div className="responsive">
                    <div className="low-stock-header">
                        <h3>Pending Purchases</h3>
                        {invoice.length > 5 ?
                            <button className="view btn"
                                onClick={() => navigate('/MyStore/Inventory?filter=low-stock')}>
                                View All
                            </button> :
                            <span></span>}
                    </div>
                    {invoice.length === 0 ? (
                        <p className="text-green-600 text-sm">All purchases are settled 🎉</p>
                    ) : (
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    <th>No.</th>
                                    <th>Invoice No.</th>
                                    <th>Invoice Date</th>
                                    <th>Vendor's Name</th>
                                    <th>Total</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.slice(0, 5).map((item, index) => (
                                    <tr key={item._id} >
                                        <td>{index + 1}</td>
                                        <td>{item.invoice_number}</td>
                                        <td>{dateFormat(item.invoice_date)}</td>
                                        <td>{item.company_name}</td>
                                        <td>{item.total_amount}</td>
                                        <td>
                                            <button className="btn edit">Change Status</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div> : null}
                {role === "Owner" || role === "Manager" ? <div className="responsive">
                    {/* Compact Daily Grid */}
                    <div className="low-stock-header">
                        <h3>Week Ahead</h3>
                        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
                            <div className="manager-indi"></div>
                            <span>Manager</span>
                        </div>
                    </div>
                    <div className="daily-grid">
                        <div className="days">
                            {staffingData.map((day, index) => (
                                <div key={index} style={{ textAlign: 'center' }}>
                                    <div className='weeks-days' style={{
                                        marginBottom: '0.25rem',
                                        fontSize: '0.75rem',
                                        lineHeight: '1rem',
                                        fontWeight: '500',
                                        color: day.isToday ? '#2563EB' : '#4B5563'
                                    }}>
                                        {day.dayName}
                                    </div>
                                    <div className="month-days">{day.dayNum}</div>

                                    {/* Staff Count Circle */}
                                    <div className={` ${day.totalStaff === 0 ? 'bg-red-100 text-red-600' :
                                        day.managers === 0 && day.totalStaff > 0 ? 'bg-yellow-100 text-yellow-600' :
                                            day.isToday ? 'bg-blue-600 text-white' :
                                                'bg-green-100 text-green-600'
                                        }`} style={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            borderRadius: '999px',
                                            width: '2rem',
                                            height: '2rem',
                                            fontSize: '0.75rem',
                                            margin: '0 auto',
                                            marginBottom: '0.5rem',
                                            lineHeight: '1rem',
                                            color: day.totalStaff === 0
                                                ? '#DC2626'
                                                : day.managers === 0 & day.totalStaff > 0
                                                    ? '#D97706'
                                                    : day.isToday
                                                        ? '#ffffff' : '#059669',
                                            backgroundColor: day.totalStaff === 0
                                                ? '#FEE2E2'
                                                : day.managers === 0 & day.totalStaff > 0
                                                    ? '#FEF3C7'
                                                    : day.isToday ? '#2563EB' : '#D1FAE5',
                                        }}>
                                        {day.totalStaff}
                                    </div>

                                    {/* Manager Indicator */}
                                    {day.managers > 0 && (
                                        <div className="manager-indi"></div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div> : null}
                <div className="responsive">
                    {/* Header */}
                    <div className="header-task">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {/* <CheckSquare className="w-4 h-4 text-blue-600" /> */}
                            <h3 className="role-based">
                                {getRoleBadgeText()}
                            </h3>
                            {/* {(role === 'Manager' || role === 'Owner') && (
                                <Eye className="w-3 h-3 text-gray-400" title="You can see assigned tasks" />
                            )} */}
                        </div>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            lineHeight: '1rem',
                            color: taskMetrics.overdue > 0
                                ? '#B91C1C'
                                : taskMetrics.dueToday > 0 ? '#C2410C' : '#1D4ED8',
                            backgroundColor: taskMetrics.overdue > 0
                                ? '#FEE2E2'
                                : taskMetrics.dueToday > 0 ? '#FFF7ED' : '#DBEAFE'
                        }}>
                            {taskMetrics.overdue > 0 && <AlertTriangle className="w-3 h-3" />}
                            <span className="font-medium">{taskMetrics.total}</span>
                            <span>Tasks</span>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="task-center">
                        {role === 'Employee' ? (
                            <>
                                <div className="task-counter" style={{ backgroundColor: '#FEF2F2' }}>
                                    <p className="task-type" style={{ color: '#DC2626' }}>{taskMetrics.overdue}</p>
                                    <p className="task-topic">Overdue</p>
                                </div>
                                <div className="task-counter" style={{ backgroundColor: '#FFF3E0' }}>
                                    <p className="task-type" style={{ color: '#dd6b20' }}>{taskMetrics.dueToday}</p>
                                    <p className="task-topic">Due Today</p>
                                </div>
                                <div className="task-counter" style={{ backgroundColor: '#E3F2FD' }}>
                                    <p className="task-type" style={{ color: '#2563EB;' }}>{taskMetrics.highPriority}</p>
                                    <p className="task-topic">High Priority</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="task-counter" style={{ backgroundColor: '#E3F2FD' }}>
                                    <p className="task-type" style={{ color: '#2563EB' }}>{taskMetrics.myTasks}</p>
                                    <p className="task-topic">My Tasks</p>
                                </div>
                                <div className="task-counter" style={{ backgroundColor: '#F3E5F5' }}>
                                    <p className="task-type" style={{ color: '#7C3AED' }}>{taskMetrics.assignedByMe}</p>
                                    <p className="task-topic">Assigned</p>
                                </div>
                                <div className="task-counter" style={{ backgroundColor: '#FFF3E0' }}>
                                    <p className="task-type" style={{ color: '#dd6b20' }}>{taskMetrics.dueToday}</p>
                                    <p className="task-topic">Due Today</p>
                                </div>
                                <div className="task-counter" style={{ backgroundColor: '#FEF2F2' }}>
                                    <p className="task-type" style={{ color: '#DC2626' }}>{taskMetrics.overdue}</p>
                                    <p className="task-topic">Overdue</p>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Task List */}
                    <div className="task-list">
                        {sortedTasks.map(task => {
                            const dueInfo = formatDueDate(task.dueDate);
                            const taskIsAssignedToMe = isMyTask(task);

                            return (
                                <div key={task._id} style={{
                                    ...baseStyle,
                                    ...(taskIsAssignedToMe ? { backgroundColor: "#eff6ff" } : { backgroundColor: "#f9fafb" }),
                                }}
                                    onMouseEnter={(e) =>
                                    (e.currentTarget.style.backgroundColor = taskIsAssignedToMe
                                        ? "#dbeafe" // blue-100
                                        : "#f3f4f6") // gray-100
                                    }
                                    onMouseLeave={(e) =>
                                    (e.currentTarget.style.backgroundColor = taskIsAssignedToMe
                                        ? "#eff6ff" // blue-50
                                        : "#f9fafb") // gray-50
                                    }>
                                    {/* Priority Indicator */}
                                    <div style={{
                                        borderRadius: '999px',
                                        width: '0.5rem',
                                        height: '2rem',
                                        color: task.priority === 'high'
                                            ? '#EF4444'
                                            : task.priority === 'medium'
                                                ? '#F59E0B'
                                                : '#10B981'
                                    }}></div>

                                    {/* Task Content */}
                                    <div style={{ flex: '1 1 0%', minWidth: '0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <p className="task-title">{task.title}</p>
                                            {taskIsAssignedToMe && (
                                                <span style={{
                                                    padding: '0.125rem 0.375rem',
                                                    borderRadius: '0.25rem',
                                                    fontSize: '0.75rem',
                                                    lineHeight: '1rem',
                                                    color: '#ffffff',
                                                    backgroundColor: '#2563EB'
                                                }}>Me</span>
                                            )}
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.25rem',
                                            marginTop: '0.5rem'
                                        }}>
                                            <div className="task-detail">
                                                {/* <User className="w-3 h-3 text-gray-400" /> */}
                                                <span style={{ fontSize: '0.75rem', lineHeight: '1rem', color: '#4B5563' }}>
                                                    {taskIsAssignedToMe ? 'Me' : task.assignedTo.name.split(' ')[0]}
                                                </span>
                                            </div>
                                            <div className="task-detail">
                                                {/* <Clock className="w-3 h-3 text-gray-400" /> */}
                                                <span style={{
                                                    fontSize: '0.75rem', lineHeight: '1rem', color: dueInfo.color
                                                }}>{dueInfo.text}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {filteredTask.length === 0 && (
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '5rem',
                                    color: '#6B7280'
                                }}>
                                {/* <CheckSquare className="w-8 h-8 mb-2 text-gray-300" /> */}
                                <p style={{ fontSize: '0.875rem', lineHeight: '1.25rem' }}>No pending tasks</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {filteredTask.length > 4 && (
                        <div style={{
                            paddingTop: '0.5rem',
                            marginTop: '0.5rem',
                            borderTopWidth: '1px',
                            borderColor: '#F3F4F6'
                        }}>
                            <button style={{
                                fontSize: '0.75rem',
                                lineHeight: '1rem',
                                color: '#2563EB'
                            }}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.backgroundColor = '#1D4ED8')
                                }>
                                onMouseLeave={(e) => {
                                    (e.currentTarget.style.backgroundColor = '#2563EB')
                                }}
                                View all {filteredTask.length} tasks
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default Dashboard;