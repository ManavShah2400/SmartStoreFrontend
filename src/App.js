import { Routes, Route, Navigate } from 'react-router-dom';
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
import DailyReport from './Component/Reports/DailyReport';
import MonthlyReport from './Component/Reports/MonthlyReport';
import ScanInvoice from './Component/ScanInvoice/ScanInvoice';
import Lottery from './Component/Lottery/Lottery';
import DailyActivity from './Component/Activity/DailyActivity';

// Read the token on every visit (not once when the app loads)
const RootRedirect = () => <Navigate to={localStorage.getItem('token') ? '/dashboard' : '/login'} replace />;

function App() {
  return (
    <BrowserRouter>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Routes>
          <Route path='/' element={<RootRedirect />} />
          {/* Public Routes */}
          <Route path='/login' element={<Login />} />
          <Route path='/signUp' element={<Signup />} />
          <Route path='/forgot' element={<Forgot />} />
          <Route path='/reset-password' element={<Reset />} />
          <Route path='/signup/store-setup' element={<RequireAuth requiredRole='Owner'> <Profile /> </RequireAuth>} />
          {/* Required Authencitation */}
          <Route element={<MainLayout />}>
            <Route path='/dashboard' element={<RequireAuth> <Dashboard /></RequireAuth>} />
            <Route path='/uploadFile' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='purchases'><Invoice /></RequireAuth>} />
            <Route path='/Finance/sales' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='sales'><SalesAndProfit /></RequireAuth>} />
            <Route path='/Sidebar/store-settings' element={<RequireAuth requiredRole={['Owner', 'Manager']}><Profile /></RequireAuth>} />
            <Route path='/userProfile' element={<RequireAuth><UserProfile /></RequireAuth>} />
            <Route path='/MyStore/Inventory' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='inventory'><Inventory /></RequireAuth>} />
            <Route path='/MyStore/ScanInvoice' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='scanInvoice'><ScanInvoice /></RequireAuth>} />
            <Route path='/MyStore/Schedule' element={<RequireAuth module='schedule'> <Schedule /></RequireAuth>} />
            <Route path='/MyStore/Task' element={<RequireAuth module='tasks'><Tasks /> </RequireAuth>} />
            <Route path='/customer' element={<RequireAuth module='customers'><Customer /></RequireAuth>} />
            <Route path='/Finance/expenses' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='expenses'><Expense /></RequireAuth>} />
            <Route path='/activity' element={<RequireAuth requiredRole={['Owner', 'Manager']}><DailyActivity /></RequireAuth>} />
            <Route path='/lottery' element={<RequireAuth module='lottery'><Lottery /></RequireAuth>} />
            <Route path='/invoiceChecker' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='purchases'><InvoiceChecker /></RequireAuth>} />
            <Route path='/Reports/daily' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='posReports'><DailyReport /></RequireAuth>} />
            <Route path='/Reports/monthly' element={<RequireAuth requiredRole={['Owner', 'Manager']} module='posReports'><MonthlyReport /></RequireAuth>} />
          </Route>
          {/* Unknown address: send people somewhere useful instead of a blank page */}
          <Route path='*' element={<Navigate to='/' replace />} />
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
