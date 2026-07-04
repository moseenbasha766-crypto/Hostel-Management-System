const { pool } = require('../config/db');

// @desc    Get mess menu
// @route   GET /api/mess
const getMessMenu = async (req, res) => {
  try {
    const { date, start_date, end_date } = req.query;
    let query = 'SELECT * FROM mess';
    let params = [];
    
    if (date) {
      query += ' WHERE date = $1 ORDER BY meal_type';
      params.push(date);
    } else if (start_date && end_date) {
      query += ' WHERE date BETWEEN $1 AND $2 ORDER BY date, meal_type';
      params.push(start_date, end_date);
    } else {
      query += ' ORDER BY date DESC, meal_type';
    }
    
    const result = await pool.query(query, params);
    res.json({ success: true, mess: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create mess menu
// @route   POST /api/mess
const createMessMenu = async (req, res) => {
  try {
    const { meal_type, menu, date } = req.body;
    
    // Check if entry exists for same date and meal type
    const existing = await pool.query(
      'SELECT * FROM mess WHERE date = $1 AND meal_type = $2',
      [date, meal_type]
    );
    
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Menu already exists for this date and meal type' });
    }
    
    const result = await pool.query(
      'INSERT INTO mess (meal_type, menu, date) VALUES ($1, $2, $3) RETURNING *',
      [meal_type, menu, date]
    );
    
    res.status(201).json({ success: true, mess: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update mess menu
// @route   PUT /api/mess/:id
const updateMessMenu = async (req, res) => {
  try {
    const { meal_type, menu, date } = req.body;
    
    const result = await pool.query(
      'UPDATE mess SET meal_type = $1, menu = $2, date = $3 WHERE id = $4 RETURNING *',
      [meal_type, menu, date, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Menu not found' });
    }
    
    res.json({ success: true, mess: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete mess menu
// @route   DELETE /api/mess/:id
const deleteMessMenu = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM mess WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Menu not found' });
    }
    
    res.json({ success: true, message: 'Menu deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMessMenu, createMessMenu, updateMessMenu, deleteMessMenu };