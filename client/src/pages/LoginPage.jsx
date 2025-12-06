import React, { useState } from 'react'
import axios from 'axios'

export default function LoginPage(){
  const [mode, setMode] = useState('user') // 'user' or 'admin'
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  const handle = async (e) => {
    e.preventDefault()
    try{
      if (mode === 'admin'){
        const res = await axios.post('http://localhost:3000/api/admin/login', { id, password })
        localStorage.setItem('adminToken', res.data.token)
        setMsg('Admin logged in, go to /admin')
      } else {
        const res = await axios.post('http://localhost:3000/api/user/login', { id, password })
        localStorage.setItem('userToken', res.data.token)
        localStorage.setItem('userId', res.data.user.id)
        setMsg('User logged in, go to /user')
      }
    }catch(err){
      setMsg(err?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div>
      <h2>Login</h2>
      <div>
        <label><input type="radio" checked={mode==='user'} onChange={()=>setMode('user')} /> User</label>
        <label style={{ marginLeft: 12 }}><input type="radio" checked={mode==='admin'} onChange={()=>setMode('admin')} /> Admin</label>
      </div>

      <form onSubmit={handle} style={{ maxWidth: 480 }}>
        <div style={{ marginTop: 8 }}>
          <label>ID</label><br/>
          <input value={id} onChange={e=>setId(e.target.value)} required/>
        </div>
        <div style={{ marginTop: 8 }}>
          <label>Password</label><br/>
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" required/>
        </div>
        <div style={{ marginTop: 12 }}>
          <button type="submit">Login</button>
        </div>
      </form>

      <div style={{ marginTop: 12, color: 'green' }}>{msg}</div>



      <div style={{ marginTop: 10 }}>
        <small>Users are pre-created (Contact with admin)</small>
      </div>
    </div>
  )
}
