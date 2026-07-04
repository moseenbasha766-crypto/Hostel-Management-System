const { pool } = require('../config/db');

// @desc    Get all complaints
// @route   GET /api/complaints
const getComplaints = async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM complaints ORDER BY created_at DESC';
    let params = [];
    
    if (status) {
      query = 'SELECT * FROM complaints WHERE status = $1 ORDER BY created_at DESC';
      params.push(status);
    }
    
    const result = await pool.query(query, params);
    res.json({ success: true, complaints: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single complaint
// @route   GET /api/complaints/:id
const getComplaintById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM complaints WHERE id = $1', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    res.json({ success: true, complaint: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create complaint
// @route   POST /api/complaints
const createComplaint = async (req, res) => {
  try {
    const { student_id, student_name, title, description } = req.body;
    
    const result = await pool.query(
      'INSERT INTO complaints (student_id, student_name, title, description, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [student_id, student_name, title, description, 'pending']
    );
    
    res.status(201).json({ success: true, complaint: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const resolved_at = status === 'resolved' ? new Date() : null;
    
    const result = await pool.query(
      'UPDATE complaints SET status = $1, resolved_at = $2 WHERE id = $3 RETURNING *',
      [status, resolved_at, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    res.json({ success: true, complaint: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
const deleteComplaint = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM complaints WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getComplaints, getComplaintById, createComplaint, updateComplaintStatus, deleteComplaint };