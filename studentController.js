const { pool } = require('../config/db');

// @desc    Get all students
// @route   GET /api/students
const getStudents = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, r.room_number, r.type as room_type, r.rent 
      FROM students s 
      LEFT JOIN rooms r ON s.room_id = r.id 
      ORDER BY s.id DESC
    `);
    res.json({ success: true, students: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
const getStudentById = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, r.room_number, r.type as room_type, r.rent 
      FROM students s 
      LEFT JOIN rooms r ON s.room_id = r.id 
      WHERE s.id = $1
    `, [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json({ success: true, student: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create student
// @route   POST /api/students
const createStudent = async (req, res) => {
  try {
    const { name, email, phone, parent_phone, address, room_id, joining_date, fees_status } = req.body;
    
    // Check if email already exists
    const existingStudent = await pool.query('SELECT * FROM students WHERE email = $1', [email]);
    if (existingStudent.rows.length > 0) {
      return res.status(400).json({ message: 'Student with this email already exists' });
    }
    
    // Check room availability
    if (room_id) {
      const roomCheck = await pool.query('SELECT capacity, current_occupancy FROM rooms WHERE id = $1', [room_id]);
      if (roomCheck.rows.length > 0 && roomCheck.rows[0].current_occupancy >= roomCheck.rows[0].capacity) {
        return res.status(400).json({ message: 'Room is full' });
      }
    }
    
    const result = await pool.query(
      'INSERT INTO students (name, email, phone, parent_phone, address, room_id, joining_date, fees_status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [name, email, phone, parent_phone, address, room_id, joining_date, fees_status || 'pending']
    );
    
    // Update room occupancy if room_id provided
    if (room_id) {
      await pool.query('UPDATE rooms SET current_occupancy = current_occupancy + 1, status = CASE WHEN current_occupancy + 1 >= capacity THEN \'full\' ELSE \'available\' END WHERE id = $1', [room_id]);
    }
    
    res.status(201).json({ success: true, student: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
const updateStudent = async (req, res) => {
  try {
    const { name, email, phone, parent_phone, address, room_id, fees_status } = req.body;
    
    // Get old room
    const oldStudent = await pool.query('SELECT room_id FROM students WHERE id = $1', [req.params.id]);
    if (oldStudent.rows.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    const result = await pool.query(
      'UPDATE students SET name = $1, email = $2, phone = $3, parent_phone = $4, address = $5, room_id = $6, fees_status = $7 WHERE id = $8 RETURNING *',
      [name, email, phone, parent_phone, address, room_id, fees_status, req.params.id]
    );
    
    // Update room occupancy
    if (oldStudent.rows[0].room_id !== room_id) {
      if (oldStudent.rows[0].room_id) {
        await pool.query('UPDATE rooms SET current_occupancy = current_occupancy - 1, status = \'available\' WHERE id = $1', [oldStudent.rows[0].room_id]);
      }
      if (room_id) {
        const roomCheck = await pool.query('SELECT capacity, current_occupancy FROM rooms WHERE id = $1', [room_id]);
        if (roomCheck.rows[0].current_occupancy >= roomCheck.rows[0].capacity) {
          return res.status(400).json({ message: 'New room is full' });
        }
        await pool.query('UPDATE rooms SET current_occupancy = current_occupancy + 1, status = CASE WHEN current_occupancy + 1 >= capacity THEN \'full\' ELSE \'available\' END WHERE id = $1', [room_id]);
      }
    }
    
    res.json({ success: true, student: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  try {
    const student = await pool.query('SELECT room_id FROM students WHERE id = $1', [req.params.id]);
    
    if (student.rows.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    if (student.rows[0].room_id) {
      await pool.query('UPDATE rooms SET current_occupancy = current_occupancy - 1, status = \'available\' WHERE id = $1', [student.rows[0].room_id]);
    }
    
    await pool.query('DELETE FROM students WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudents, getStudentById, createStudent, updateStudent, deleteStudent };