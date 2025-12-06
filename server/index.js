const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const DATA_PATH = path.join(__dirname, 'db.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

const app = express();
app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' })); // adjust if frontend port differs
app.use('/uploads', express.static(UPLOADS_DIR));

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// simple helpers
function readDB(){ return JSON.parse(fs.readFileSync(DATA_PATH)); }
function writeDB(obj){ fs.writeFileSync(DATA_PATH, JSON.stringify(obj, null, 2)); }

// authentication middleware
function authMiddleware(req, res, next){
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({message:'Missing auth'});
  const token = authHeader.split(' ')[1];
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch(e){
    return res.status(401).json({message:'Invalid token'});
  }
}

// admin-only middleware
function adminOnly(req, res, next){
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({message:'Admin only'});
  next();
}

// MULTER
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// --- Routes ---

// Admin login (only preset admin accepted)
app.post('/api/admin/login', (req, res) => {
  const { id, password } = req.body;
  const db = readDB();
  if (id === db.admin.id && password === db.admin.password){
    const token = jwt.sign({ role: 'admin', id: db.admin.id }, JWT_SECRET, { expiresIn: '8h' });
    return res.json({ token });
  }
  return res.status(401).json({ message: 'Invalid admin credentials' });
});

// User login (must match one of precreated users in db.json)
app.post('/api/user/login', (req, res) => {
  const { id, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.id === id && u.password === password);
  if (!user) return res.status(401).json({ message:'Invalid credentials' });
  const token = jwt.sign({ role: 'user', id: user.id, name: user.name }, JWT_SECRET, { expiresIn: '8h' });
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Admin create a task
app.post('/api/admin/tasks', authMiddleware, adminOnly, (req, res) => {
  const { title, category, description, reward } = req.body;
  if (!title || !category) return res.status(400).json({ message:'Missing fields' });
  const db = readDB();
  const task = {
    id: uuidv4(),
    title,
    category, // "facebook", "twitter", "coinmarketcap"
    description: description || '',
    reward: reward || 0,
    createdAt: Date.now()
  };
  db.tasks.push(task);
  writeDB(db);
  res.json({ task });
});

// Get tasks (public for logged-in users)
app.get('/api/tasks', authMiddleware, (req, res) => {
  const db = readDB();
  res.json({ tasks: db.tasks });
});

// User submit proof for a task (link + optional screenshot)
app.post('/api/user/submissions', authMiddleware, upload.single('screenshot'), (req, res) => {
  if (req.user.role !== 'user') return res.status(403).json({ message:'Users only' });
  const { taskId, proofLink, note } = req.body;
  if (!taskId || !proofLink) return res.status(400).json({ message:'taskId and proofLink required' });
  const db = readDB();
  const task = db.tasks.find(t => t.id === taskId);
  if (!task) return res.status(400).json({ message:'Task not found' });

  const submission = {
    id: uuidv4(),
    taskId,
    userId: req.user.id,
    proofLink,
    note: note || '',
    screenshot: req.file ? `/uploads/${path.basename(req.file.path)}` : null,
    status: 'pending',
    createdAt: Date.now()
  };
  db.submissions.push(submission);
  writeDB(db);
  res.json({ submission });
});

// Admin list submissions
app.get('/api/admin/submissions', authMiddleware, adminOnly, (req, res) => {
  const db = readDB();
  res.json({ submissions: db.submissions, tasks: db.tasks });
});

// Admin approve/reject submission
app.post('/api/admin/submissions/:id/approve', authMiddleware, adminOnly, (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const sub = db.submissions.find(s => s.id === id);
  if (!sub) return res.status(404).json({ message:'Not found' });
  sub.status = 'approved';
  writeDB(db);
  res.json({ sub });
});
app.post('/api/admin/submissions/:id/reject', authMiddleware, adminOnly, (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const sub = db.submissions.find(s => s.id === id);
  if (!sub) return res.status(404).json({ message:'Not found' });
  sub.status = 'rejected';
  writeDB(db);
  res.json({ sub });
});

// Optional: Admin add user (admin-only)
app.post('/api/admin/users', authMiddleware, adminOnly, (req, res) => {
  const { id, name, email, password } = req.body;
  if (!id || !password) return res.status(400).json({ message:'id and password required' });
  const db = readDB();
  if (db.users.find(u => u.id === id)) return res.status(400).json({ message:'User exists' });
  db.users.push({ id, name: name || id, email: email || '', password });
  writeDB(db);
  res.json({ message:'User added' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`Server running on ${PORT}`));
