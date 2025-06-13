import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import './App.css';
import Login from './Component/Login/Login';
import Signup from './Component/SignUp/SignUp';
import Dashboard from './Component/Dashboard/Dashboard';
import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path='/Login' element={<Login />} />
      <Route path='/SignUp' element={<Signup/> } />
      <Route path='/Dashboard' element={<Dashboard />} />
    </Routes>
    <ToastContainer 
    position="top-center"
    hideProgressBar={false}
    newestOnTop={false}/>
    </BrowserRouter>
  );
}

export default App;
