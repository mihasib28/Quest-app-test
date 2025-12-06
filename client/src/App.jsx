import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import UserDashboard from './pages/UserDashboard'
import AdminDashboard from './pages/AdminDashboard'

export default function App(){
  return (
    <div>
      <nav className="navbar">
        <Link to="/">Home</Link>
        <Link to="/login">Login</Link>
        <Link to="/user">User</Link>
        <Link to="/admin">Admin</Link>
      </nav>

      <div className="page-container">
        <Routes>
          <Route path="/" element={<div><h2>Welcome</h2><p>Select Login to continue.</p></div>} />
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/user" element={<UserDashboard/>} />
          <Route path="/admin" element={<AdminDashboard/>} />
        </Routes>
      </div>
    </div>
  )
}
