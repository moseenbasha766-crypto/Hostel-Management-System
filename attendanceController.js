const { pool } = require('../config/db');

// @desc    Get attendance
// @route   GET /api/attendance
const getAttendance = async (req, res) => {
  try {
    const { date, student_id, start_date, end_date } = req.query;
    let query = 'SELECT * FROM attendance';
    let params = [];
    let conditions = [];
    
    if (date) {
      conditions.push(`date = $${params.length + 1}`);
      params.push(date);
    }
    if (student_id) {
      conditions.push(`student_id = $${params.length + 1}`);
      params.push(student_id);
    }
    if (start_date && end_date) {
      conditions.push(`date BETWEEN $${params.length + 1} AND $${params.length + 2}`);
      params.push(start_date, end_date);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY date DESC, student_name';
    
    const result = await pool.query(query, params);
    res.json({ success: true, attendance: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark attendance
// @route   POST /api/attendance
const markAttendance = async (req, res) => {
  try {
    const { student_id, student_name, date, status, check_in_time, check_out_time } = req.body;
    
    // Check if attendance already marked for this student on this date
    const existing = await pool.query(
      'SELECT * FROM attendance WHERE student_id = $1 AND date = $2',
      [student_id, date]
    );
    
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Attendance already marked for this student on this date' });
    }
    
    const result = await pool.query(
      'INSERT INTO attendance (student_id, student_name, date, status, check_in_time, check_out_time) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [student_id, student_name, date, status, check_in_time || null, check_out_time || null]
    );
    
    res.status(201).json({ success: true, attendance: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update attendance
// @route   PUT /api/attendance/:id
const updateAttendance = async (req, res) => {
  try {
    const { status, check_in_time, check_out_time } = req.body;
    
    const result = await pool.query(
      'UPDATE attendance SET status = $1, check_in_time = $2, check_out_time = $3 WHERE id = $4 RETURNING *',
      [status, check_in_time, check_out_time, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    res.json({ success: true, attendance: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete attendance
// @route   DELETE /api/attendance/:id
const deleteAttendance = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM attendance WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    res.json({ success: true, message: 'Attendance record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAttendance, markAttendance, updateAttendance, deleteAttendance };