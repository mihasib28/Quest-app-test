import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function AdminDashboard(){
  const [tasks, setTasks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('facebook')
  const [description, setDescription] = useState('')
  const [reward, setReward] = useState(0)
  const token = localStorage.getItem('adminToken')

  useEffect(()=>{ fetchAll() }, [token])

  const fetchAll = async ()=>{
    if (!token) return
    try{
      const t = await axios.get('http://localhost:3000/api/tasks', { headers: { Authorization: `Bearer ${token}` } })
      setTasks(t.data.tasks)
      const s = await axios.get('http://localhost:3000/api/admin/submissions', { headers: { Authorization: `Bearer ${token}` } })
      setSubmissions(s.data.submissions)
    }catch(err){
      console.error(err)
    }
  }

  const createTask = async (e) => {
    e.preventDefault()
    try{
      await axios.post('http://localhost:3000/api/admin/tasks', { title, category, description, reward }, { headers: { Authorization: `Bearer ${token}` } })
      setTitle(''); setDescription(''); setReward(0)
      fetchAll()
    }catch(err){ alert(err?.response?.data?.message || 'Error') }
  }

  const act = async (id, action) => {
    try{
      await axios.post(`http://localhost:3000/api/admin/submissions/${id}/${action}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      fetchAll()
    }catch(err){ console.error(err) }
  }

  if (!token) return <div>Please login as admin first at /login</div>

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ flex:1 }}>
          <h3>Create Task</h3>
          <form onSubmit={createTask}>
            <div><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" required/></div>
            <div style={{ marginTop:8 }}>
              <select value={category} onChange={e=>setCategory(e.target.value)}>
                <option value="facebook">Facebook Group Post</option>
                <option value="twitter">Twitter (like/comment/retweet)</option>
                <option value="coinmarketcap">CoinMarketCap Vote</option>
              </select>
            </div>
            <div style={{ marginTop:8 }}><input value={reward} onChange={e=>setReward(e.target.value)} placeholder="Reward" type="number"/></div>
            <div style={{ marginTop:8 }}><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description"/></div>
            <div style={{ marginTop:8 }}><button type="submit">Create</button></div>
          </form>

          <h3 style={{ marginTop: 16 }}>Existing Tasks</h3>
          {tasks.map(t=>(
            <div key={t.id} className="card">
              <strong>{t.title}</strong><div>{t.category} - reward: {t.reward}</div>
              <div>{t.description}</div>
            </div>
          ))}
        </div>

        <div style={{ width:420 }}>
          <h3>Submissions</h3>
          {submissions.map(s=>(
            <div className="card" key={s.id}>
              <div><strong>TaskId:</strong> {s.taskId}</div>
              <div><strong>User:</strong> {s.userId}</div>
              <div><strong>Proof:</strong> <a href={s.proofLink} target="_blank">{s.proofLink}</a></div>
              {s.screenshot && <div><a href={`http://localhost:3000${s.screenshot}`} target="_blank">Screenshot</a></div>}
              <div><strong>Status:</strong> {s.status}</div>
              <div style={{ marginTop:8 }}>
                <button onClick={()=>act(s.id,'approve')}>Approve</button>
                <button onClick={()=>act(s.id,'reject')} style={{ marginLeft:8 }}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
