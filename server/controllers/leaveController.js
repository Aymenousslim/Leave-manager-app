const pool = require('../db');
const { calculateWorkingDays } = require('../utils/workingDays');

// Create a new leave request for an employee
async function createLeaveRequest(req, res) {
  try {
    const { employee_id, req_num, leave_type, start_date, end_date, reason } = req.body;
    const [result] = await pool.query(
      `INSERT INTO leave_req (employee_id, req_num, leave_type, start_date, end_date, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [employee_id, req_num, leave_type, start_date, end_date, reason]
    );
    res.status(201).json({ id: result.insertId, message: 'Leave request created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error occurred' });
  }
}

// List all leave requests, optionally filter by status or employee
async function getLeaveRequests(req, res) {
  try {
    const { status, employee_id } = req.query;
    let sql = `
      SELECT lr.*, e.fullname_fr, e.fullname_ar
      FROM leave_req lr
      JOIN employee e ON lr.employee_id = e.id
      WHERE 1=1
    `;
    const params = [];
    if (status) {
      sql += ' AND lr.status = ?';
      params.push(status);
    }
    if (employee_id) {
      sql += ' AND lr.employee_id = ?';
      params.push(employee_id);
    }
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error occurred' });
  }
}

async function approveLeaveRequest(req, res) {
  try {
    const { id } = req.params;

    const [reqRows] = await pool.query('SELECT * FROM leave_req WHERE id = ?', [id]);
    if (reqRows.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }
    const leaveReq = reqRows[0];

    if (leaveReq.status !== 'pending') {
      return res.status(400).json({ error: `Request already ${leaveReq.status}` });
    }

    const daysToDeduct = await calculateWorkingDays(leaveReq.start_date, leaveReq.end_date);
    const year = new Date(leaveReq.start_date).getFullYear();

    const [balanceRows] = await pool.query(
      'SELECT * FROM leave_balance WHERE employee_id = ? AND YEAR(year) = ?',
      [leaveReq.employee_id, year]
    );
    if (balanceRows.length === 0) {
      return res.status(400).json({ error: 'No leave balance record found for this employee/year' });
    }
    const balance = balanceRows[0];

    if (balance.remaining_days < daysToDeduct) {
      return res.status(400).json({
        error: `Insufficient leave balance: needs ${daysToDeduct}, has ${balance.remaining_days}`,
      });
    }

    await pool.query(
      'UPDATE leave_balance SET remaining_days = remaining_days - ? WHERE id = ?',
      [daysToDeduct, balance.id]
    );

    await pool.query("UPDATE leave_req SET status = 'approved' WHERE id = ?", [id]);

    res.json({ message: 'Leave request approved', days_deducted: daysToDeduct });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error occurred' });
  }
}

async function rejectLeaveRequest(req, res) {
  try {
    const { id } = req.params;
    const [result] = await pool.query(
      "UPDATE leave_req SET status = 'rejected' WHERE id = ? AND status = 'pending'",
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Leave request not found or already processed' });
    }
    res.json({ message: 'Leave request rejected' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error occurred' });
  }
}

  async function deleteLeaveRequest(req, res){
    try{
      const { id } = req.params;
      const [result] = await pool.query(
        "DELETE FROM leave_req WHERE id = ? AND status = 'pending'",
        [id]
      );
      if (result.affectedRows === 0) {
        return res.status(400).json({ error: 'Only pending requests can be deleted,or the request does not exist'});      
      }
      res.json({ message:'Leave request deleted'});
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Database error occured' });
    }
  }

module.exports = {
  createLeaveRequest,
  getLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest,
  deleteLeaveRequest,
};