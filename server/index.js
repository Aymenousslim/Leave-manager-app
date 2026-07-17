const express = require('express');
const cors = require('cors');
const pool = require('./db');
const employeeRoutes = require('./routes/employees');
const leaveRoutes = require('./routes/leave');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/employees', employeeRoutes);
app.use('/api/leave', leaveRoutes);

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});