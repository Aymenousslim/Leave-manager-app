//logic that talks to the database 

const pool = require('../db');

async function getAllEmployees(req, res) {
    try {
        const [rows] = await pool.query(
            'SELECT id, CIN, fullname_fr, fullname_ar, grade_fr FROM employee'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error:'Database error' });
    }
}
async function getEmployeeById(req, res) {
    try {
        const {id} = req.params;
        const [rows] = await pool.query(
            'SELECT id, CIN, fullname_fr, fullname_ar, grade_fr FROM employee WHERE id = ?',  
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({error: 'Employee not found'});
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error:'Database error' });
    }
}
async function createEmployee(req, res) {
    try {
        const { CIN, fullname_fr, fullname_ar, grade_f, doe, dob, phon, office, service } = req.body;
        const [result] = await pool.query(
            'INSERT INTO employee (CIN, fullname_fr, fullname_ar, grade_fr, doe, dob, phon, office, service) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [CIN,fullname_fr, fullname_ar, grade_f, doe, dob, phon, office, service]
        );
        res.status(201).json({ id: result.insertId, message: 'Employee created'});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error:'Database error'});
    }
}
async function updateEmployee(req, res) {
    try{
        const {id} = req.params;
        const { CIN, fullname_fr, fullname_ar, grade_fr, doe, dob, phon, office, service } = req.body;
        const [result] = await pool.query(
            'UPDATE employee SET CIN = ?, fullname_fr = ?, fullname_ar = ?, grade_fr = ?, doe = ?, dob = ?, phon = ?, office = ?, service = ? WHERE id = ?',
            [CIN, fullname_fr, fullname_ar, grade_fr, doe, dob, phon, office, service, id]
        );
        if(result.affectedRows === 0){
            return res.status(404).json({error: 'Employee not found'});
    }
    res.json({message: 'Employee updated'});
    } catch(err){
        console.error(err);
        res.status(500).json({error: 'Database error'});
    }
}
    async function createBalance(req,res){
        try{
            const { id } = req.params;
            const { year, remaining_days } =req.body;

            if (remaining_days> 22) {
                return res.status(400).json({ error:'Leave balance cannot exceed 22 days per year' });
            }
            const [existing] = await pool.query(
                'SELECT id FROM leave_balance WHERE employee_id = ? AND YEAR(year) = ?',
                [id, year]
            );
            if (existing.length > 0) {
                return res.status(400).json({error: 'A balance record already exists for this employee/year'});
            }
            const [result] = await pool.query(
                'INSERT INTO leave_balance (employee_id, year, remaining_days) VALUES(?, ?, ?)',
                [id, `${year}-01-01`, remaining_days]      
            );
            res.status(201).json({ id: result.insertId, message: 'Leave balance created'})
        } catch (err){
            console.error(err);
            res.status(500).json({ error: 'Database error'});
        }
    }

    async function getBalances(req,res){
        try{
            const { id } = req.params;
            const [rows] = await pool.query(
                'SELECT id, employee_id, year, remaining_days FROM leave_balance WHERE employee_id = ? ORDER BY year DESC',
                [id]
            );
            res.json(rows);
        } catch (err){
            console.error(err);
            res.status(500).json({error: 'Database error'});
        }
    }

    async function deleteEmployee(req, res) {
        try{
            const { id } = req.params;
            const[result] = await pool.query('DELETE FROM employee WHERE id = ?', [id]);
            if (result.affectedRows ===0){
                return res.status(404).json({ error: 'Employee not found'});
            }
            res.json({ message: 'Employee deleted'});
        }catch (err) {
            if (err.code === 'ER_ROW_IS_REFERENCED_2'){
                return res.status(400).json({
                    error: 'Cannot delete employee with existing leave requests or balance records',
                });
            }
            console.error(err);
            res.status(500).json({ error: 'Database error'});
        }
    }

module.exports = { getAllEmployees, getEmployeeById, createEmployee, updateEmployee, createBalance, getBalances, deleteEmployee };

// req.params holds ulr segments (like /api/employees/:id) and req.body holds the data sent in the request body (like JSON data for creating or updating an employee).
// SQL PLACEHOLDERS (?) are used to prevent SQL injection attacks by safely inserting user-provided data into the query its a standard defense.