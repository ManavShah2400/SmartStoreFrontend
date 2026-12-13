import React, { useState, useEffect, useCallback } from "react";
import { Icons } from "../Assest/icons";
import { handleError, handleSuccess, baseUrl, apiError } from "../Common/utils";

const InvoiceInformation = ({ storeId, token }) => {
    const [invoiceType, setInvoiceType] = useState([]);
    const [name, setName] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const { Edit, Delete } = Icons;

    const request = useCallback(async (path, method = 'GET', body) => {
        const response = await fetch(`${baseUrl}/invoiceType/${storeId}${path}`, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: body ? JSON.stringify(body) : undefined
        });
        return response.json();
    }, [storeId, token]);

    const fetchInvoiceType = useCallback(async () => {
        try {
            const result = await request('');
            if (result.success) setInvoiceType(result.data);
            else {
                handleError(apiError(result));
                setInvoiceType([]);
            }
        } catch (err) {
            handleError(`Something went wrong: ${err}`);
        }
    }, [request]);

    useEffect(() => {
        if (storeId && token) fetchInvoiceType();
    }, [storeId, token, fetchInvoiceType]);

    const resetForm = () => {
        setName('');
        setEditingId(null);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!name.trim()) return handleError('Name is required');
        setLoading(true);
        try {
            const result = editingId
                ? await request(`/${editingId}`, 'PUT', { name })
                : await request('', 'POST', { name });
            if (result.success) {
                handleSuccess(result.message);
                resetForm();
                fetchInvoiceType();
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            handleError(`Something went wrong: ${err}`);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this invoice type?')) return;
        try {
            const result = await request(`/${id}`, 'DELETE');
            if (result.success) {
                handleSuccess(result.message);
                if (editingId === id) resetForm();
                fetchInvoiceType();
            } else {
                handleError(apiError(result));
            }
        } catch (err) {
            handleError(`Something went wrong: ${err}`);
        }
    };

    return (
        <form onSubmit={handleSave}>
            <div className="input-div">
                <label>Invoice Type</label>
                <input
                    className="inputFieldProfile"
                    placeholder="Name"
                    value={name}
                    maxLength={50}
                    onChange={(e) => setName(e.target.value)} />
            </div>
            <hr />
            <div className="button-container">
                <button type="submit" className="submitButton" disabled={loading}>
                    {loading ? 'Saving...' : editingId ? 'Save Type' : 'Add Type'}
                </button>
                {editingId && <button type="button" className="submitButton" onClick={resetForm}>Cancel</button>}
            </div>
            <div>
                <h3>Current Invoice List</h3>
                {invoiceType.length === 0 && <p>No invoice types yet.</p>}
                <ul className="staff-list mt-2">
                    {invoiceType.map((type) => (
                        <li key={type.id} className="staff-underlist">
                            <div className="staff-div">
                                <span>Name: {type.name}</span>
                            </div>
                            <button type="button" className="btnStaff edit"
                                onClick={() => { setEditingId(type.id); setName(type.name); }}>Edit
                                <Edit style={{ padding: '0 5px' }} />
                            </button>
                            <button type="button" className="btnStaff delete" onClick={() => handleDelete(type.id)}>Delete
                                <Delete style={{ padding: '0 5px' }} />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </form>
    );
}

export default InvoiceInformation;
