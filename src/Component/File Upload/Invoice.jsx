import React, { useState } from "react";
import { Icons } from "../Assest/icons";
import './uploadFile.css';
import UploadFileModal from "./uploadFileModal";
import Modal from "react-modal";
import { useInvoiceRows, InvoiceItemsTable } from "./invoiceItems";

const { Upload } = Icons;

// Compares the prices on an invoice with the store's own prices. Nothing is saved here.
function Invoice() {
    const [showBox, setShowBox] = useState(false);
    const storeId = localStorage.getItem('storeId');
    const { rows, loading, matchItems, changeRow } = useInvoiceRows();

    const handleClose = () => setShowBox(false);
    const handleUploaded = async (invoiceItems) => {
        if (await matchItems(storeId, invoiceItems, { replace: true })) handleClose();
    };

    return (
        <>
            {/* Upload Modal */}
            <Modal
                isOpen={showBox}
                onRequestClose={handleClose}
                ariaHideApp={false}
                id="expense-modal"
                className="demo">
                <UploadFileModal
                    path='priceCheck'
                    onClose={handleClose}
                    storeId={storeId}
                    onSuccess={handleUploaded}
                />
            </Modal>
            <div className="main">
                <div className="actionBar">
                    <h1>Check Invoice Price</h1>
                    <button type="button" className="btnInv" onClick={() => setShowBox(true)}>
                        <Upload className="iconAction" /> Upload Invoice
                    </button>
                </div>
                {loading && <p className="loading-text">Loading…</p>}
                {rows.length === 0 && !loading && (
                    <div className="empty-state">Upload a vendor invoice to compare its prices with your store prices.</div>
                )}
                {rows.length > 0 && <InvoiceItemsTable rows={rows} onChange={changeRow} />}
            </div>
        </>
    )
}

export default Invoice;
