const express = require('express');
const router = express.Router();
const {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    createBalance,
    getBalances,
    deleteEmployee,
} = require('../controllers/employeeController');

router.get('/', getAllEmployees);
router.get('/:id', getEmployeeById);
router.post('/', createEmployee);
router.put('/:id', updateEmployee);
router.get('/:id/balance', getBalances);
router.post('/:id/balance', createBalance);
router.delete('/:id', deleteEmployee);

module.exports = router;
//(maps a URL+method to that controller function)