// Role helpers. 'role' in localStorage is the user's role in the store they picked at login.
export const MANAGERS = ['Owner', 'Manager'];
export const currentRole = () => localStorage.getItem('role');
export const isManager = () => MANAGERS.includes(currentRole());
