const pool = require('../db');

async function calculateWorkingDays(startDate, endDate) {
    const [holidayRows] = await pool.query('SELECT month, day FROM holidays');
    const holidaysSet = new Set(holidayRows.map(h => `${h.month}-${h.day}`));

    let count = 0;
    let current = new Date (startDate);
    const end = new Date(endDate);

    while (current <= end) {
        const dayOfWeek = current.getDay(); // 0 = Sunday, 6 = Saturday
        const key = `${current.getMonth() + 1}-${current.getDate()}`;

        if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidaysSet.has(key)) {
            count++;
        }
        current.setDate(current.getDate() + 1);
    }

    return count;
}

module.exports = { calculateWorkingDays };