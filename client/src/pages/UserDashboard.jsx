import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function UserDashboard(){
  const [tasks, setTasks] = useState([])
  const [selectedTask, setSelectedTask] = useState(null)
  const [proofLink, setProofLink] = useState('')
  const [file, setFile] = useState(null)
  const [msg, setMsg] = useState('')

  const token = localStorage.getItem('userToken')

  useEffect(()=>{
    if (!token) return
    axios.get('http://localhost:3000/api/tasks', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>setTasks(r.data.tasks))
      .catch(()=>setTasks([]))
  }, [token])

  const submitProof = async (e) => {
    e.preventDefault()
    if (!selectedTask) return setMsg('Select a task')
    try{
      const form = new FormData()
      form.append('taskId', selectedTask.id)
      form.append('proofLink', proofLink)
      if (file) form.append('screenshot', file)
      const res = await axios.post('http://localhost:3000/api/user/submissions', form, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } })
      setMsg('Submitted, status pending')
      setProofLink(''); setFile(null)
    }catch(err){
      setMsg(err?.response?.data?.message || 'Submit failed')
    }
  }

  if (!token) return <div>Please login as user first at /login</div>

  return (
    <div>
      <h2>User Dashboard</h2>
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ flex: 1 }}>
          <h3>Tasks</h3>
          {tasks.map(t=>(
            <div key={t.id} className="card" onClick={()=>setSelectedTask(t)} style={{ cursor:'pointer', background: selectedTask?.id===t.id ? '#f0f8ff' : '#fff' }}>
              <strong>{t.title}</strong>
              <div>{t.category}</div>
              <div>{t.description}</div>
            </div>
          ))}
        </div>
        <div style={{ width: 360 }}>
          <h3>Submit Proof</h3>
          <form onSubmit={submitProof}>
            <div>
              <label>Selected Task:</label><br/>
              <input readOnly value={selectedTask ? selectedTask.title : ''} style={{ width:'100%' }}/>
            </div>
            <div style={{ marginTop: 8 }}>
              <label>Proof Link (post url)</label><br/>
              <input value={proofLink} onChange={e=>setProofLink(e.target.value)} required style={{ width:'100%' }}/>
            </div>
            <div style={{ marginTop: 8 }}>
              <label>Screenshot (optional)</label><br/>
              <input type="file" onChange={e=>setFile(e.target.files[0])} />
            </div>
            <div style={{ marginTop: 8 }}>
              <button type="submit">Submit Proof</button>
            </div>
          </form>
          <div style={{ marginTop: 12 }}>{msg}</div>
        </div>
      </div>
    </div>
  )
}
