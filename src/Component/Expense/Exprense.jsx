import React, { useState, useCallback, useEffect} from "react";
import { Icons } from "../Assest/icons";
import './Expense.css';
import FilterExpenseModal from "./Buttons/FilterExpenseModal";
import AddExpenseModal from "./Buttons/AddExpenseModal";

function Expense() {
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [showFilter, setShowFilter] = useState(false);
    const [showAdd, setShowAdd] = useState(false);
    const [token, setToken] = useState(null);
    const [storeId, setStoreId] = useState(null);
    const [invoice, setInvoice] = useState([]);
    const { Search, Filter, Add } = Icons;
    const [totalAmount, setTotalAmount] = useState(null);

    const handleFilter = () => setShowFilter(true);
    const handleAdd = () => setShowAdd(true);
    const handleClose = () => {
        setShowFilter(false);
        setShowAdd(false);
    }
    const now = new Date();
    const monthYear = now.toLocaleString("default", { month: "long", year: "numeric" });

    const fetchExpense = useCallback(async (storeId) => {
        setLoading(true);
        if (!storeId) return null;
        try{
            const response = await fetch(`http://localhost:8080/invoice/getInvoice/${storeId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            const { success, total } = result;
            if (success) {
                setTotalAmount(total);
                setInvoice(result.data);
                console.log("Inventory fetched:", result.data);
            } else {
                console.error("Error fetching inventory:", result.message);
                setInvoice([]);
            }
        }catch(err) {
            console.log("Error: ", err);
        }finally{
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
        if (storeId && token) fetchExpense(storeId);
    }, [storeId, token, fetchExpense]);

    return (
        <div className="main">
            <div className="actionBar">
                <h1>Expense</h1>
                {/* Search */}
                <div className="searchInv">
                    <Search className='searchInv-icon' />
                    <input
                        type="text"
                        placeholder="Search"
                        className="searchInv-text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)} />
                </div>
                {/* Filter Button */}
                <button type="button" className="btnInv" onClick={handleFilter}>
                    Filter <Filter className="classAction" />
                </button>
                <FilterExpenseModal
                    show={showFilter}
                    onClose={handleClose}
                />
                {/* Add Button */}
                <button type="button" className="btnInv" onClick={handleAdd}>
                    Add <Add className="classAction" />
                </button>
                <AddExpenseModal
                    show={showAdd}
                    onClose={handleClose} />

                {/* Sort Button */}
                <button type="button" className="btnInv">
                    Sort
                </button>
            </div>
            <div className="total_expense">
                <h3>Total Monthly Expense (for {monthYear}): </h3>
                <h3>${totalAmount}</h3>
            </div>
            <table className="Expense-table">
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Expense ID</th>
                        <th>Invoice No.</th>
                        <th>Category</th>
                        <th>Vendor's Name</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Payment Method</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {invoice.map((item, index) => (
                        <tr key={item._id}>
                            <td>{index +1}</td>
                            <td>{item.expense_id}</td>
                            <td>{item.invoice_number}</td>
                            <td>{item.category}</td>
                            <td>{item.company_name}</td>
                            <td>{item.invoice_date}</td>
                            <td>{item.total_amount}</td>
                            <td>{item.payment_method}</td>
                            <td>Pending</td>
                            <td>Action buttons</td>
                        </tr>
                    ) )}
                </tbody>
            </table>
        </div>
    )
}

export default Expense;