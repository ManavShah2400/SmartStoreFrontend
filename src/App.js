import { Routes, Route } from 'react-router-dom';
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path='/' element={<Login />} />
        <Route path='/signUp' element={<Signup />} />
        <Route path='/forgot' element={<Forgot />} />
        <Route path='/reset-password' element={<Reset />} />
        <Route path='/signup/store-setup' element={<RequireAuth requiredRole='Owner'> <Profile /> </RequireAuth>} />
        {/* Required Authencitation */}
        <Route element={<MainLayout />}>
          <Route path='/dashboard' element={<RequireAuth> <Dashboard /></RequireAuth>} />
          <Route path='/uploadFile' element={<RequireAuth> <Invoice /> </RequireAuth>} />
          <Route path='/sales' element={<RequireAuth><SalesAndProfit /></RequireAuth>} />
          <Route path='/Sidebar/store-settings' element={<RequireAuth requiredRole='Owner'> <Profile /> </RequireAuth>} />
          <Route path='/MyStore/Inventory' element={<RequireAuth requiredRole='Owner'><Inventory /></RequireAuth>} />
          <Route path='/MyStore/Schedule' element={<Schedule />} />
          <Route path='/MyStore/Task' element={<Tasks />} />
          <Route path='/customer' element={<Customer />} />
          <Route path='/Finance/expenses' element={<Expense />} />
        </Route>
      </Routes>
      <ToastContainer
        position="top-center"
        hideProgressBar={false}
        newestOnTop={false} />
    </BrowserRouter>
  );
}

export default App;
