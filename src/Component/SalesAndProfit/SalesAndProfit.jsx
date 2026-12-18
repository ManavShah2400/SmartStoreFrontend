import React, { useCallback, useEffect, useState } from "react";
import { Icons } from "../Assest/icons";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { handleError, baseUrl, dateFormat, apiError, money, downloadCsv } from "../Common/utils";
import Modal from "react-modal";
import UploadSales from "./UploadSales";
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
    // 'pos' when the month's sales come from the POS, 'manual' when from uploads
    const [salesSource, setSalesSource] = useState('manual');
    const [netProfit, setNetProfit] = useState('');
    const [grandTotal, setGrandTotal] = useState('');
    const profitTone = netProfit > 0 ? 'tone-success' : 'tone-danger';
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
            const { success, totalExpense, operatingCosts, grandTotal, totalSales, salesSource, netProfit, mergedData, sales } = result;
            if (success) {
                setTotalPages(sales.totalPages);
                // Deleting the last sale of a page leaves that page empty
                if (pageNumber > 1 && pageNumber > sales.totalPages) setPage(Math.max(sales.totalPages, 1));
                setGrandTotal(grandTotal);
                setNetProfit(netProfit);
                setSales(totalSales);
                setSalesSource(salesSource);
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
    const COLORS = ["#0e9f78", "#6366f1", "#f59e0b", "#ef4444", "#0ea5e9", "#8b5cf6"];
    const handleClose = () => {
        setUploadSales(false);
    };
    const SummaryCard = ({ title, value, tone, hint }) => (
        <div className="kpi-card static">
            <span className="kpi-label">{title}</span>
            <span className={`kpi-value ${tone || ''}`}>{value}</span>
            {hint && <span className="kpi-hint">{hint}</span>}
        </div>
    );

    const handleDelete = (item) => {
        setShowDelete(true);
        setSelectedSale(item);
    }
    // The month's totals, expense breakdown and sales entries as one CSV
    const handleExport = () => {
        const month = format(selectedMonth, 'MMMM yyyy');
        downloadCsv(`sales-and-profit-${format(selectedMonth, 'yyyy-MM')}.csv`, [
            ['Month', month],
            ['Total sales', Number(sales || 0).toFixed(2)],
            ['Sales source', salesSource === 'pos' ? 'POS' : 'Uploaded reports'],
            ['Total expenses', Number(grandTotal || 0).toFixed(2)],
            ['Net profit', Number(netProfit || 0).toFixed(2)],
            [],
            ['Expense category', 'Amount'],
            ...data.map((d) => [d.name, Number(d.value || 0).toFixed(2)]),
            [],
            ['Sales from', 'Sales to', 'Note', 'Amount'],
            ...salesDisplay.map((x) => [String(x.from).slice(0, 10), String(x.to).slice(0, 10), x.note || '', Number(x.sale_amount || 0).toFixed(2)]),
        ]);
    };

    return (
        <div className="page">
            {loading && <p className="loading-text">Loading…</p>}
            <div className="actionBar page-actions">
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
                    <button type="button" className="btn-secondary" onClick={() => setIsPickerOpen(false)}>Cancel</button>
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
                <button type="button" className="btnInv" onClick={handleExport}>Export</button>
            </div>
            <div className="kpi-row three">
                <SummaryCard title="Total Sales" value={money(sales)} tone="tone-info"
                    hint={salesSource === 'pos' ? 'From your POS. Uploaded reports are not added, to avoid counting twice.' : 'From uploaded sales reports'} />
                <SummaryCard title="Total Expenses" value={money(grandTotal)} tone="tone-danger" />
                <SummaryCard title="Net Profit" value={money(netProfit)} tone={profitTone} />
            </div>
            <div className="dash-grid">
                <section className="card">
                    <div className="card-header"><h3>Sales for {selectedMonth ? format(selectedMonth, 'MMMM yyyy') : 'Select a Month'}</h3></div>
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
                            {salesDisplay.length === 0 && (
                                <tr><td colSpan={6} className="empty-row">No sales uploaded for this month yet.</td></tr>
                            )}
                            {salesDisplay.map((item, index) => (
                                <tr key={item.id}>
                                    <td>{(page - 1) * limit + index + 1}</td>
                                    <td>{dateFormat(item.from)}</td>
                                    <td>{dateFormat(item.to)}</td>
                                    <td>{item.note}</td>
                                    <td>{money(item.sale_amount)}</td>
                                    <td>
                                        <button className="btn delete" onClick={() => handleDelete(item)}>Delete</button>
                                    </td>
                                </tr>
                            )
                            )}
                        </tbody>
                    </table>
                    {(totalPages > 1 ?
                        <div className="pagination">
                            <button onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                                disabled={page === 1 || loading}
                                className="limit-button" >
                                <Left /> Previous
                            </button>
                            <span>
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
                </section>
                <section className="card">
                    <div className="card-header"><h3>Expense breakdown</h3></div>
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
                                innerRadius={70}
                                outerRadius={130}
                                paddingAngle={2}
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
                </section>
                <section className="card card-wide">
                    <div className="card-header"><h3>Sales vs purchases</h3></div>
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart data={lineData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                            <CartesianGrid stroke="#eef0f3" vertical={false} />
                            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                            <YAxis tickLine={false} axisLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                            <Tooltip />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                            <Line type="monotone" dataKey="sales" name="Sales" stroke="#0e9f78" strokeWidth={2.5} dot={false} />
                            <Line type="monotone" dataKey="purchases" name="Purchases" stroke="#6366f1" strokeWidth={2.5} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </section>
            </div>
        </div>
    );
}

export default SalesAndProfit;