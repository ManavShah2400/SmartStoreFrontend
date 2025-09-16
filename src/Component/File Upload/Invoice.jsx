import React, { useState, useEffect } from "react";
import { Icons } from "../Assest/icons";
import { handleError, handleSuccess } from "../Common/utils";
import './uploadFile.css';
import UploadFileModal from "./uploadFileModal";

const { Upload } = Icons;
function Invoice() {
    const [loading, setLoading] = useState(false);
    const [showBox, setShowBox] = useState(false);
    const [showNewType, setShowNewType] = useState(false);
    const toogleBox = () => setShowBox(true);
    const handleNewType = () => {
        setShowBox(false);
        setShowNewType(true);
    }
    const [selectedFile, setSelectedFile] = useState(null);
    const [newInvoice, setNewInvoice] = useState('');
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [types, setTypes] = useState([]);
    const [storeId, setStoreId] = useState(null);
    const [userId, setUserId] = useState(null);
    const [markup, setMarkup] = useState(20);

    const handleCloseNew = () => {
        setShowBox(true);
        setShowNewType(false);
    }
    const handleClose = () => {
        setShowBox(false);
    };
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        const savedUserId = localStorage.getItem('UserId');
        setStoreId(savedStoreId);
        setUserId(savedUserId);
    }, []);

    useEffect(() => {
        if (storeId) {
            fetchType(storeId);
        }
    }, [storeId]);

    const fetchType = async (storeIdParam) => {
        const token = localStorage.getItem('token');
        if (!storeIdParam) return null;
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8080/invoiceType/store/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            if (result.success) {
                setTypes(result.data);
            } else {
                setTypes([]); // ← important fallback
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
            setTypes([]); // ← important fallback on network failure too
        } finally {
            setLoading(false);
        }
    };

    const handleUploadNewType = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (!newInvoice) {
            handleError("Please enter invoice type");
            setLoading(false);
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const url = `http://localhost:8080/invoiceType/invoice-type`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    storeId: storeId,
                    name: newInvoice,
                    createdBy: userId

                })
            });
            const result = await response.json();
            const { message, success } = result;
            setLoading(false);
            setNewInvoice('');
            setShowNewType(false);
            setShowBox(true);
            if (success) {
                handleSuccess(message);
            } else {
                handleError(message);
            }
        } catch (err) {
            handleError(err);
            console.log("Error: ", err);
        } finally {
            setLoading(false);
        }
    }

    const handleUpload = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (!selectedFile) {
            handleError("Please select a file first!");
            setLoading(false);
            return;
        }
        const formData = new FormData();
        formData.append("file", selectedFile);
        try {
            const response = await fetch("http://localhost:8080/invoice/upload", {
                method: "POST",
                body: formData,
            });
            const result = await response.json();
            console.log(result);
            if (result && result.invoice && Array.isArray(result.invoice.invoice_items)) {
                setInvoiceItems(result.invoice.invoice_items);
            } else {
                setInvoiceItems([]);
                handleError("Invalid data received from server.");
            }
            setShowBox(false); // close modal after upload
            setSelectedFile(null); // reset file input
        } catch (error) {
            handleError("Failed to upload invoice.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveToDB = async () => {
        try {
            const response = await fetch("http://localhost:5000/save-invoice", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    items: invoiceItems,
                    markup: markup
                }),
            });

            const result = await response.json();
            alert(result.message);
            // optionally clear data after save
            setInvoiceItems([]);
        } catch (error) {
            handleError("Failed to save invoice.");
            console.error(error);
        }
    };

    return (
        <>
            {/* Upload Modal */}
            {showNewType && (
                <div className="modal-overlay">
                    <div className="modal">
                        <button onClick={handleCloseNew} type="button" className="close-btn">X</button>
                        <h2>Add New Invoice Type</h2>
                        <form onSubmit={handleUploadNewType}>
                            <div className="form-group">
                                <input type="text" placeholder="Invoice Type" value={newInvoice}
                                    onChange={(e) => setNewInvoice(e.target.value)} />
                            </div>
                            <button type="Submit" className="AddItemBtn">
                                {loading ? (
                                    <span>
                                        <span className="loader mr-2 inline-block"></span> Loading...
                                    </span>
                                ) : (
                                    "Add New Type"
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}
            <UploadFileModal 
            show={showBox}
            onClose={handleClose}
            storeId={storeId}
            setInvoiceItems={setInvoiceItems}
            />
            {/* {showBox && (
                <div className="modal-overlay">
                    <div className="modal">
                        <button onClick={handleClose} type="button" className="close-btn">X</button>
                        <h2>Upload New Invoice</h2>
                        <form onSubmit={handleUpload}>
                            <div className="form-group">
                                <div>
                                    <select>
                                        <option value="Select Invoice Type">Select Invoice type</option>
                                        {(types || []).map((type) => (
                                            <option key={type._id} value={type._id}>
                                                {type.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button type="button" className="AddItemBtn" onClick={handleNewType}>Add new type</button>
                                </div>
                                <input type="file" onChange={handleFileChange} className="mb-4" />
                                {selectedFile && (
                                    <div className="mb-2">
                                        <p><strong>Selected File:</strong> {selectedFile.name}</p>
                                        <p><strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                                    </div>
                                )}
                            </div>
                            <button type="Submit" className="AddItemBtn">
                                {loading ? (
                                    <span>
                                        <span className="loader mr-2 inline-block"></span> Loading...
                                    </span>
                                ) : (
                                    "Upload"
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )} */}
            <div className="main">
                <div className="actionBar">
                    <h1>Upload Invoice</h1>
                    <div>
                        <button type="button" className="btnUpl" onClick={toogleBox}>
                            Upload <Upload className="iconAction" />
                        </button>
                        <button type="button" className="btnUpl">Export</button>
                    </div>
                </div>

                {invoiceItems.length > 0 && (
                    <div className="invoice-table-container">
                        <h2>Extracted Invoice Data</h2>
                        <div style={{ margin: '10px 0' }}>
                            <label>Markup %: </label>
                            <input
                                type="number"
                                value={markup}
                                onChange={(e) => setMarkup(parseFloat(e.target.value))}
                                style={{ width: '60px', marginLeft: '5px' }}
                            />
                        </div>
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    {invoiceItems.length > 0 &&
                                        Object.keys(invoiceItems[0]).map((key, index) => (
                                            <th key={index}>{key}</th>
                                        ))}
                                    <th>Suggested Price (+{markup}%)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoiceItems.map((item) => {
                                    const unitPrice = parseFloat(item.unit_price.replace('$', ''));
                                    const suggestedPrice = (unitPrice * (1 + markup / 100)).toFixed(2);
                                    return (
                                        <tr key={item._id}>
                                            {Object.values(item).map((value, colIdx) => (
                                                <td key={colIdx}>{value}</td>
                                            ))}
                                            <td>${suggestedPrice}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <button
                            className="addButton"
                            style={{ marginTop: '10px' }}
                            onClick={handleSaveToDB}
                        >
                            Save Invoice to DB
                        </button>
                    </div>
                )}
            </div>
        </>
    )
}

export default Invoice;