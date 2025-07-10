import React, { useState } from "react";
import { Icons } from "../Assest/icons";
import { handleError } from "../Common/utils";

const { Upload } = Icons;
function Invoice() {
    const [loading, setLoading] = useState(false);
    const [showBox, setShowBox] = useState(false);
    const toogleBox = () => setShowBox(true);
    const [selectedFile, setSelectedFile] = useState(null);
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [markup, setMarkup] = useState(20);

    const handleClose = () => {
        setShowBox(false);
    };
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };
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
            if (result && result.cleanedData && Array.isArray(result.cleanedData.invoice_items)) {
                setInvoiceItems(result.cleanedData.invoice_items);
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
            {showBox && (
                <div className="modal-overlay">
                    <div className="modal">
                        <button onClick={handleClose} type="button" className="close-btn">X</button>
                        <h2>Upload New Invoice</h2>
                        <form onSubmit={handleUpload}>
                            <div className="form-group">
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
            )}
            <div className="main">
                <div className="actionBar">
                    <h1>Upload Invoice</h1>
                    <div>
                        <button type="button" className="addButton" onClick={toogleBox}>
                            Upload <Upload className="iconAction" />
                        </button>
                        <button type="button" className="addButton" onClick={toogleBox}>Export</button>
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
                                {invoiceItems.map((item, idx) => {
                                    const unitPrice = parseFloat(item.unit_price.replace('$', ''));
                                    const suggestedPrice = (unitPrice * (1 + markup / 100)).toFixed(2);
                                    return (
                                        <tr key={idx}>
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