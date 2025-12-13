import React, { useState } from "react";

function storeCreation() {
    const [token, setToken] = useState('');
    const [userId, setUserId] = useState('');
    const [form, setForm] = useState({
        businessType: '',
        selectedBusinessType: '',
        OwnerEmail: '',
        BusinessName: '',
        streetAddress: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
        staffFullName: '',
        staffEmail: '',
        staffPhoneNumber: '',
        staffRole: '',
        invoiceType: ''
    })
}