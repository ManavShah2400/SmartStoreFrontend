import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';
import Login from './Component/Login/Login';
import Signup from './Component/SignUp/SignUp';
import Dashboard from './Component/Dashboard/Dashboard';
import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Login />} />
      <Route path='/SignUp' element={<Signup/> } />
      <Route path='/Dashboard' element={<Dashboard />} />
    </Routes>
    </BrowserRouter>
  );
}

export default App;
