const { pool } = require('../config/db');

// @desc    Get all rooms
// @route   GET /api/rooms
const getRooms = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM rooms ORDER BY room_number');
    res.json({ success: true, rooms: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get available rooms
// @route   GET /api/rooms/available
const getAvailableRooms = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM rooms WHERE current_occupancy < capacity ORDER BY room_number');
    res.json({ success: true, rooms: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
const getRoomById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM rooms WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json({ success: true, room: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create room
// @route   POST /api/rooms
const createRoom = async (req, res) => {
  try {
    const { room_number, type, capacity, rent } = req.body;
    
    // Check if room number exists
    const existingRoom = await pool.query('SELECT * FROM rooms WHERE room_number = $1', [room_number]);
    if (existingRoom.rows.length > 0) {
      return res.status(400).json({ message: 'Room number already exists' });
    }
    
    const result = await pool.query(
      'INSERT INTO rooms (room_number, type, capacity, rent) VALUES ($1, $2, $3, $4) RETURNING *',
      [room_number, type, capacity, rent]
    );
    
    res.status(201).json({ success: true, room: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
const updateRoom = async (req, res) => {
  try {
    const { room_number, type, capacity, rent, status } = req.body;
    
    const result = await pool.query(
      'UPDATE rooms SET room_number = $1, type = $2, capacity = $3, rent = $4, status = $5 WHERE id = $6 RETURNING *',
      [room_number, type, capacity, rent, status, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    res.json({ success: true, room: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
const deleteRoom = async (req, res) => {
  try {
    // Check if room has students
    const students = await pool.query('SELECT * FROM students WHERE room_id = $1', [req.params.id]);
    if (students.rows.length > 0) {
      return res.status(400).json({ message: 'Cannot delete room with students assigned. Please reassign students first.' });
    }
    
    const result = await pool.query('DELETE FROM rooms WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getRooms, getAvailableRooms, getRoomById, createRoom, updateRoom, deleteRoom };