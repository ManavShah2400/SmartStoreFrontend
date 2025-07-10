import React, { useState } from "react";
import { handleError, handleSuccess } from "../Common/utils";

const UploadFileModal = ({ show, onClose, onSuccess, storeId }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    if (!show) {
        return null;
    }
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };
    const handleUpload = async () => {
        setLoading(true);
        if (!selectedFile) {
            handleError("Please select a file first!");
            return;
        }
    }

    return (
        <div className="modal-overlay">
            <div className="modal">
                <button onClick={onClose} type="button" className="close-btn">X</button>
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
    );
}

export default UploadFileModal;