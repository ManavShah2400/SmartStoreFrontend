import { Routes, Route, Navigate } from 'react-router-dom';
import { isTokenExpired } from './Component/Common/utils';
import { ToastContainer } from 'react-toastify';
import './App.css';
import Login from './Component/Login/Login';
import Signup from './Component/SignUp/SignUp';
import Dashboard from './Component/Dashboard/Dashboard';
import { BrowserRouter } from 'react-router-dom';
import Profile from './Component/Profile/Profile';
import MainLayout from './Component/MainLayout';
import RequireAuth from '../src/Component/isAuthorized';
import Inventory from './Component/Inventory/Inventory';
import Schedule from './Component/Schedule/Schedule';
import Tasks from './Component/Task/Tasks';
import Forgot from './Component/Forgot/Forgot';
import Reset from './Component/Forgot/ResetPassword';
import Invoice from './Component/File Upload/Invoice';
import SalesAndProfit from './Component/SalesAndProfit/SalesAndProfit';
import Customer from './Component/Customer/Customer';
import Expense from './Component/Expense/Exprense';
import UserProfile from './Component/Profile/UserProfile';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import InvoiceChecker from './Component/File Upload/invoiceChecker';

// Send "/" (and unknown URLs) to the dashboard when logged in, otherwise to login.
function HomeRedirect() {
  const token = localStorage.getItem('token');
  const loggedIn = token && !isTokenExpired(token);
  return <Navigate to={loggedIn ? '/dashboard' : '/login'} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Routes>
          <Route path='/' element={<HomeRedirect />} />
          {/* Public Routes */}
          <Route path='/login' element={<Login />} />
          <Route path='/signUp' element={<Signup />} />
          <Route path='/forgot' element={<Forgot />} />
          <Route path='/reset-password' element={<Reset />} />
          <Route path='/signup/store-setup' element={<RequireAuth requiredRole='Owner'> <Profile /> </RequireAuth>} />
          {/* Required Authencitation */}
          <Route element={<MainLayout />}>
            <Route path='/dashboard' element={<RequireAuth> <Dashboard /></RequireAuth>} />
            <Route path='/uploadFile' element={<RequireAuth> <Invoice /> </RequireAuth>} />
            <Route path='/Finance/sales' element={<RequireAuth><SalesAndProfit /></RequireAuth>} />
            <Route path='/Sidebar/store-settings' element={<RequireAuth requiredRole='Owner'> <Profile /> </RequireAuth>} />
            <Route path='/userProfile' element={<RequireAuth><UserProfile /></RequireAuth>} />
            <Route path='/MyStore/Inventory' element={<RequireAuth requiredRole='Owner'><Inventory /></RequireAuth>} />
            <Route path='/MyStore/Schedule' element={<RequireAuth> <Schedule /></RequireAuth>} />
            <Route path='/MyStore/Task' element={<RequireAuth><Tasks /> </RequireAuth>} />
            <Route path='/customer' element={<Customer />} />
            <Route path='/Finance/expenses' element={<RequireAuth><Expense /></RequireAuth>} />
            <Route path='/invoiceChecker' element={<RequireAuth><InvoiceChecker /></RequireAuth>} />
          </Route>
          <Route path='*' element={<HomeRedirect />} />
        </Routes>
      </LocalizationProvider>
      <ToastContainer
        position="top-center"
        hideProgressBar={false}
        newestOnTop={false} />
    </BrowserRouter>
  );
}

export default App;
