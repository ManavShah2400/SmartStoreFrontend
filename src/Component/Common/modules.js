// Which SmartStore modules the current store uses (set per store in
// Store Settings > Business & Modules). Saved in localStorage so menus and
// page guards can read it without waiting for the API.
import { useEffect, useState } from 'react';
import { baseUrl } from './utils';

export const ALL_MODULES = ['inventory', 'scanInvoice', 'purchases', 'schedule', 'tasks',
    'customers', 'sales', 'expenses', 'posReports', 'lottery'];

const EVENT = 'smartstore-modules-changed';

export const getModules = () => {
    try {
        const saved = JSON.parse(localStorage.getItem('modules'));
        return Array.isArray(saved) ? saved : ALL_MODULES;
    } catch {
        return ALL_MODULES;
    }
};

export const hasModule = (key) => !key || getModules().includes(key);

export const saveModules = (modules) => {
    localStorage.setItem('modules', JSON.stringify(modules));
    window.dispatchEvent(new Event(EVENT));
};

const authHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` });

// Reads the store's modules from the API and saves them. Returns the setup or null.
export const refreshStoreSetup = async (storeId = localStorage.getItem('storeId')) => {
    if (!storeId || !localStorage.getItem('token')) return null;
    try {
        const res = await fetch(`${baseUrl}/store/${storeId}/setup`, { headers: authHeaders() });
        const result = await res.json();
        if (!result.success) return null;
        saveModules(result.data.modules);
        localStorage.setItem('businessType', result.data.businessType || '');
        return result.data;
    } catch {
        return null; // keep whatever we had
    }
};

export const fetchCatalog = async () => {
    const res = await fetch(`${baseUrl}/store/catalog`, { headers: authHeaders() });
    const result = await res.json();
    if (!result.success) throw new Error(result.message || 'Could not load business types');
    return result.data; // { businessTypes, modules }
};

// Re-renders when the modules change (after login or saving settings)
export const useModules = () => {
    const [modules, setModules] = useState(getModules);
    useEffect(() => {
        const update = () => setModules(getModules());
        window.addEventListener(EVENT, update);
        window.addEventListener('storage', update);
        return () => {
            window.removeEventListener(EVENT, update);
            window.removeEventListener('storage', update);
        };
    }, []);
    return { modules, has: (key) => !key || modules.includes(key) };
};
