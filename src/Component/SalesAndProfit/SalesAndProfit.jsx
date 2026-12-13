import React, { useCallback, useEffect, useState } from "react";
import { Icons } from "../Assest/icons";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { handleError, baseUrl, dateFormat, apiError } from "../Common/utils";
import Modal from "react-modal";
import UploadSales from "./UploadSales";
import { Grid, Paper, Typography } from '@mui/material';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { format } from 'date-fns';
import DeleteTaskModal from "../Task/DeleteTaskModal";

const SalesAndProfit = () => {
    const { Upload, Left, Right } = Icons;
    const [storeId, setStoreId] = useState(null);
    const [uploadSales, setUploadSales] = useState(false);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState([]);
    const [lineData, setLineData] = useState([]);
    const [sales, setSales] = useState('');
    const [netProfit, setNetProfit] = useState('');
    const [grandTotal, setGrandTotal] = useState('');
    const profitColor = netProfit > 0 ? '#388e3c' : '#d32f2f';
    const [selectedMonth, setSelectedMonth] = useState(() => new Date());
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [salesDisplay, setSalesDisplay] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;
    const [showDelete, setShowDelete] = useState(false);
    const [selectedSale, setSelectedSale] = useState(null);

    const handleMonthChange = (newDate) => {
        if (newDate && !isNaN(newDate)) {
            setSelectedMonth(newDate);
            setPage(1);
        }
        setIsPickerOpen(false);
    };

    const getExpenseSummary = useCallback(async (storeId, month, pageNumber) => {
        setLoading(true);
        try {
            const response = await
                fetch(`${baseUrl}/salesAndProfile/getTotal/${storeId}?month=${format(month, 'MMMM yyyy')}&limit=${limit}&page=${pageNumber}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });
            const result = await response.json();
            const { success, totalExpense, operatingCosts, grandTotal, totalSales, netProfit, mergedData, sales } = result;
            if (success) {
                setTotalPages(sales.totalPages);
                // Deleting the last sale of a page leaves that page empty
                if (pageNumber > 1 && pageNumber > sales.totalPages) setPage(Math.max(sales.totalPages, 1));
                setGrandTotal(grandTotal);
                setNetProfit(netProfit);
                setSales(totalSales);
                setLineData(mergedData);
                setSalesDisplay(sales.data);
                const formatedData = [
                    { name: "Purchases", value: totalExpense },
                    { name: "Rent", value: operatingCosts.rent },
                    { name: "Utilities", value: operatingCosts.utilities },
                    { name: "Payroll", value: operatingCosts.payroll },
                    { name: "Other", value: operatingCosts.other }
                ];
                setData(formatedData.filter(entry => entry.value > 0));
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            console.log(err);
            handleError(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        setToken(localStorage.getItem('token'));
        setStoreId(savedStoreId);
    }, []);

    // Whenever storeId updates, fetch inventory
    useEffect(() => {
        if (storeId && token) {
            getExpenseSummary(storeId, selectedMonth, page);
        };
    }, [storeId, token, getExpenseSummary, selectedMonth, page]);
    // Define colors for each category
    const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];
    const handleClose = () => {
        setUploadSales(false);
    };
    const SummaryCard = ({ title, value, color }) => (
        <Paper elevation={3} style={{
            // Define base styles
            padding: '24px',
            textAlign: 'center',
            borderRadius: '12px',
            // boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px',
            backgroundColor: '#e3f9fd', // Light blue background
            backgroundImage: 'none',
            transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
            // Define hover state styles
            '&:hover': {
                transform: 'scale(1.02)',
                boxShadow: 'rgba(149, 157, 165, 0.3) 0px 12px 30px',
            }
        }}>
            <Typography variant="subtitle2"
                color="text.secondary"
                sx={{
                    margin: '1rem',
                    fontWeight: 600, // Make the subtitle bolder
                    textTransform: 'uppercase', // Use uppercase for a clean, modern look
                    letterSpacing: '0.05em', // Add letter spacing
                }}>{title}</Typography>
            <Typography variant="h5"
                sx={{
                    marginTop: '8px',
                    color: color || 'black', // Use the dynamic color
                    fontWeight: 700 // Make the main value even bolder
                }}>{value}</Typography>
        </Paper>
    );

    const handleDelete = (item) => {
        setShowDelete(true);
        setSelectedSale(item);
    }
    return (
        <div className="main">
            {loading && <p>Loading....</p>}
            <div className="actionBar">
                <h1>Sales and Profit</h1>
                {/* Filter */}
                <button type="button" className="btnInv" onClick={() => setIsPickerOpen(true)}>
                    {selectedMonth ? format(selectedMonth, 'MMMM yyyy') : 'Select a Month'}
                </button>
                {/* The DatePicker component is hidden by default and controlled by state */}
                <Modal
                    isOpen={isPickerOpen}
                    onRequestClose={() => setIsPickerOpen(false)}
                    ariaHideApp={false}
                    id="sales-modal"
                    className="demo">
                    <h3>Select a Month</h3>
                    <DesktopDatePicker
                        views={['month', 'year']}
                        // onClose={() => setIsPickerOpen(false)}
                        value={selectedMonth}
                        onChange={handleMonthChange}
                        maxDate={new Date()}
                    // slotProps={{
                    //     textField: {
                    //         variant: 'standard',
                    //     },
                    // }}
                    />
                    <button style={{ marginTop: '2rem' }} type="button" onClick={() => setIsPickerOpen(false)} >cancel</button>
                </Modal>
                <Modal
                    isOpen={showDelete}
                    onRequestClose={() => setShowDelete(false)}
                    ariaHideApp={false}
                    id="delete-modal"
                    className="demo">
                    <DeleteTaskModal
                        path={"Sales"}
                        onClose={() => setShowDelete(false)}
                        onSuccess={() => getExpenseSummary(storeId, selectedMonth, page)}
                        item={selectedSale}
                        storeId={storeId}
                    />
                </Modal>
                {/* Add */}
                <button type="button" className="btnInv" onClick={() => setUploadSales(true)}>
                    Upload Monthly Sales Report <Upload className="iconAction" />
                </button>
                {/* Add Modal */}
                <Modal
                    isOpen={uploadSales}
                    onRequestClose={handleClose}
                    ariaHideApp={false}
                    id="sales-modal"
                    className="demo">
                    <UploadSales
                        onClose={handleClose}
                        token={token}
                        onSuccess={() => getExpenseSummary(storeId, selectedMonth, page)}
                        storeId={storeId} />
                </Modal>
                {/* <button type="button" className="btnInv">Import CSV</button> */}
                <button type="button" className="btnInv">Export</button>
            </div>
            <div >
                <Grid container spacing={2} style={{ display: 'flex', justifyContent: 'space-evenly' }}>
                    <Grid>
                        <SummaryCard title="Total Sales" value={`$${sales.toLocaleString()}`} color="#1976d2" />
                    </Grid>
                    <Grid>
                        <SummaryCard title="Total Expenses" value={`$${grandTotal.toLocaleString()}`} color="#d32f2f" />
                    </Grid>
                    <Grid>
                        <SummaryCard title="Net Profit" value={`$${netProfit.toLocaleString()}`} color={profitColor} />
                    </Grid>
                </Grid>
            </div>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                // alignContent: 'center',
                margin: '2rem'
            }}>
                <div>
                    <h1>Sales for {selectedMonth ? format(selectedMonth, 'MMMM yyyy') : 'Select a Month'}</h1>
                    {/* <ResponsiveContainer width="100%" height={400} style={{ overflowX: 'hidden' }}> */}
                    <table className="Expense-table">
                        <thead>
                            <tr>
                                <th>No.</th>
                                <th>From</th>
                                <th>To</th>
                                <th>Note</th>
                                <th>Sales</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {salesDisplay.map((item, index) => (
                                <tr key={item.id}>
                                    <td>{(page - 1) * limit + index + 1}</td>
                                    <td>{dateFormat(item.from)}</td>
                                    <td>{dateFormat(item.to)}</td>
                                    <td>{item.note}</td>
                                    <td>${item.sale_amount}</td>
                                    <td>
                                        <button className="btn delete" onClick={() => handleDelete(item)}>Delete</button>
                                    </td>
                                </tr>
                            )
                            )}
                        </tbody>
                    </table>
                    {(totalPages > 1 ?
                        <div className="pagination" style={{
                            marginTop: '20px',
                            display: 'flex', justifyContent: 'center'
                        }}>
                            <button onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                                disabled={page === 1 || loading}
                                className="limit-button" >
                                <Left /> Previous
                            </button>
                            <span style={{ margin: "0 10px" }}>
                                Page {page} of {totalPages}
                            </span>
                            <button
                                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                                disabled={page === totalPages || loading}
                                className="limit-button">
                                Next <Right />
                            </button>
                        </div> : null)}
                    {/* </ResponsiveContainer> */}
                </div>
                <div>
                    <h1>Expense Breakdown</h1>
                    <ResponsiveContainer width="100%" height={400}>
                        <PieChart width={500} height={400}>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) =>
                                    `${name}: ${(percent * 100).toFixed(0)}%`
                                }
                                outerRadius={150}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <h1>Sales Vs Purchases</h1>
            <ResponsiveContainer width="100%" height={400}>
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
        </div>
    );
}

export default SalesAndProfit;