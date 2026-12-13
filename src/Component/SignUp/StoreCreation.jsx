import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import '../SignUp/SignUp.css';
import { handleError, handleSuccess, baseUrl } from "../Common/utils";
import { Images } from "../Assest/images";

const BUSINESS_TYPES = ["Liquor Store", "Gas Store", "Grocery Store", "Convenience Store", "Other"];
const STEPS = ["Business", "Address", "Inventory"];

// Store setup shown to an Owner right after sign-up.
// Step 1 and 2 collect the store details and create the store; step 3 lets the
// owner upload a master inventory list now or skip it and do it later from
// Store Settings.
function StoreCreation() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [form, setForm] = useState({
        selectedBusinessType: '',
        otherBusinessType: '',
        businessName: '',
        streetAddress: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'United States of America',
    });

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const businessType = form.selectedBusinessType === 'Other'
        ? form.otherBusinessType.trim()
        : form.selectedBusinessType;

    const validateStep = () => {
        if (step === 0) {
            if (!businessType) return 'Please select a business type';
            if (!form.businessName.trim()) return 'Please enter the business name';
        }
        if (step === 1) {
            if (!form.streetAddress.trim() || !form.city.trim() || !form.state.trim()
                || !form.zipCode.trim() || !form.country.trim()) {
                return 'All address fields are required';
            }
        }
        return null;
    };

    const handleNext = (e) => {
        e.preventDefault();
        const error = validateStep();
        if (error) return handleError(error);
        if (step === 1) return createStore();
        setStep(step + 1);
    };

    const createStore = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            handleError('Your session has expired. Please log in again.');
            return navigate('/login');
        }
        setLoading(true);
        try {
            // The Mongo backend reads the owner from the token and wants camelCase;
            // the PostgreSQL backend wants ownerId and snake_case. Send both until
            // the frontend is moved to one backend.
            const response = await fetch(`${baseUrl}/store/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    businessType,
                    businessName: form.businessName.trim(),
                    streetAddress: form.streetAddress.trim(),
                    city: form.city.trim(),
                    state: form.state.trim(),
                    zipCode: form.zipCode.trim(),
                    country: form.country.trim(),
                    ownerId: localStorage.getItem('UserId'),
                    business_type: businessType,
                    business_name: form.businessName.trim(),
                    address: form.streetAddress.trim(),
                    zipcode: form.zipCode.trim(),
                })
            });
            const result = await response.json();
            if (result.success && result.storeId) {
                handleSuccess(result.message || 'Store created');
                localStorage.setItem('storeId', result.storeId);
                localStorage.setItem('storeName', form.businessName.trim());
                setStoreId(result.storeId);
                setStep(2);
            } else {
                handleError(result.message || 'Could not create the store');
            }
        } catch (err) {
            console.error('Error creating store:', err);
            handleError('Could not reach the server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return handleError('Please choose a file first, or skip this step');
        setLoading(true);
        const formData = new FormData();
        formData.append('csvContent', selectedFile);
        try {
            const response = await fetch(`${baseUrl}/invoice/sync-master-inventory/${storeId}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
                body: formData,
            });
            const result = await response.json();
            if (result.success) {
                handleSuccess('Master list uploaded');
                navigate('/dashboard');
            } else {
                handleError(result.message || 'Upload failed. You can try again from Store Settings.');
            }
        } catch (err) {
            console.error('Error uploading master list:', err);
            handleError('Upload failed. You can try again from Store Settings.');
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        if (step === 0) {
            return (
                <>
                    <select className="inputField" name="selectedBusinessType"
                        value={form.selectedBusinessType} onChange={handleChange}>
                        <option value="">Select Business Type</option>
                        {BUSINESS_TYPES.map((t) => (
                            <option key={t} value={t}>{t === 'Other' ? 'Other Business' : t}</option>
                        ))}
                    </select>
                    {form.selectedBusinessType === 'Other' && (
                        <input className="inputField" name="otherBusinessType" placeholder="Type of business"
                            value={form.otherBusinessType} onChange={handleChange} />
                    )}
                    <input className="inputField" name="businessName" placeholder="Business Name"
                        value={form.businessName} onChange={handleChange} />
                </>
            );
        }
        if (step === 1) {
            return (
                <>
                    <input className="inputField" name="streetAddress" placeholder="Street Address"
                        value={form.streetAddress} onChange={handleChange} />
                    <input className="inputField" name="city" placeholder="City"
                        value={form.city} onChange={handleChange} />
                    <input className="inputField" name="state" placeholder="State"
                        value={form.state} onChange={handleChange} />
                    <input className="inputField" name="zipCode" placeholder="Zip Code"
                        value={form.zipCode} onChange={handleChange} />
                    <input className="inputField" name="country" placeholder="Country"
                        value={form.country} onChange={handleChange} />
                </>
            );
        }
        return (
            <>
                <p style={{ margin: 0 }}>
                    <strong>{form.businessName}</strong> is ready. Upload your master inventory list
                    (CSV) now, or skip and do it later from Store Settings.
                </p>
                <input type="file" accept=".csv,text/csv" onChange={(e) => setSelectedFile(e.target.files[0])} />
            </>
        );
    };

    return (
        <div className="login-container">
            <div className="form">
                <form onSubmit={handleNext}>
                    <h1 style={{ marginBottom: '7% 0' }}>SmartStore Systems</h1>
                    <h2>Set up your store</h2>
                    <p style={{ color: '#555' }}>
                        Step {step + 1} of {STEPS.length}: {STEPS[step]}
                    </p>
                    <div className="input">{renderStep()}</div>

                    {step < 2 ? (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            {step > 0 && (
                                <button type="button" className="submitButton" disabled={loading}
                                    onClick={() => setStep(step - 1)}>
                                    Back
                                </button>
                            )}
                            <button type="submit" className="submitButton" disabled={loading}>
                                {loading ? 'Creating...' : step === 1 ? 'Create Store' : 'Next'}
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button type="button" className="submitButton" disabled={loading}
                                onClick={() => navigate('/dashboard')}>
                                Skip for now
                            </button>
                            <button type="button" className="submitButton" disabled={loading || !selectedFile}
                                onClick={handleUpload}>
                                {loading ? 'Uploading...' : 'Upload & Finish'}
                            </button>
                        </div>
                    )}
                </form>
            </div>
            <div><img src={Images.loginImage} alt="Website Logo" width="200" className="login-Image" style={{ margin: 'auto' }} /></div>
        </div>
    );
}

export default StoreCreation;
